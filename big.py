"""Disk-backed imports. Keep raw rows out of the browser and the Flask session."""
import sqlite3, os, json, csv, io, time, math
from pathlib import Path
from collections import deque
from core import iter_csv,parse_date,validate_rules,FIELDS,csv_safe,RULE_LABELS
from contextlib import closing
ROOT=Path(__file__).resolve().parent/'instance'/'bulk'
ROOT.mkdir(parents=True,exist_ok=True)
def conn(path):
    c=sqlite3.connect(path,timeout=10)
    c.execute('pragma temp_store=FILE')
    c.execute('pragma cache_size=-8192')
    return c

def build(path,stream,rules,progress=lambda *args:None):
    with closing(conn(path)) as c:
        c.execute('pragma journal_mode=OFF')
        c.executescript('create table t(id text primary key,c text,d text,a real,ch text,s text);create table bad(n integer primary key,id text,error text);')
        n=0
        for n,r in enumerate(iter_csv(stream),1):
            id,cid,d,a,ch,s=r.values()
            errors=['Missing '+k for k,v in r.items() if not v]
            if any(len(v)>120 for v in r.values()):errors.append('Field exceeds 120 characters')
            try:
                a=float(a)
                if not .01<=a<=1e12: raise ValueError()
            except ValueError:errors.append('Invalid positive amount')
            try:d=parse_date(d).isoformat(timespec='seconds')
            except (ValueError,OverflowError):errors.append('Invalid timestamp')
            if s not in ('success','failed','pending'):errors.append('Invalid status')
            if not errors and not c.execute('insert or ignore into t values(?,?,?,?,?,?)',(id,cid,d,round(a,2),ch,s)).rowcount:errors.append('Duplicate transaction ID')
            if errors:c.execute('insert into bad values(?,?,?)',(n+1,id[:120],'; '.join(errors)))
            if n%25000==0: progress('Validating',n)
        if not c.execute('select 1 from t limit 1').fetchone():raise ValueError('No valid transactions. Check dates, amounts and statuses.')
        progress('Indexing',n)
        c.executescript('create index bycustomer on t(c,d,id);create index bydate on t(d,id);create table flags(i integer primary key,p text,h int,r int,f int,review text);create table meta(data text);')
        rerun(c,rules,progress)
        c.commit()

def rerun(c,rules,progress=lambda *args:None):
    rules=validate_rules(rules)
    c.execute('create temp table fresh(i integer primary key,p text,h int,r int,f int,review text)')
    last=None
    for n,(i,cid,d,a,s) in enumerate(c.execute('select rowid,c,d,a,s from t order by c,d,id'),1):
        if cid!=last: last=cid;recent=deque();fail=deque()
        t=parse_date(d)
        for queue,key in ((recent,'repeat_minutes'),(fail,'failed_minutes')):
            while queue and (t-queue[0]).total_seconds()>rules[key]*60:queue.popleft()
        recent.append(t)
        if s=='failed':fail.append(t)
        h=int(a>rules['amount_threshold'])
        r=len(recent) if len(recent)>=rules['repeat_count'] else 0
        f=len(fail) if s=='failed' and len(fail)>=rules['failed_count'] else 0
        if h or r or f:c.execute("insert into fresh values(?,?,?,?,?,'Pending')",(i,'High' if f or h and r else 'Medium',h,r,f))
        if n%25000==0:progress('Checking rules',n)
    added,shifted=c.execute('select count(*) filter(where flags.i is null),count(*) filter(where flags.p!=fresh.p) from fresh left join flags using(i)').fetchone()
    removed=c.execute('select count(*) from flags left join fresh using(i) where fresh.i is null').fetchone()[0]
    c.execute('delete from flags')
    c.execute('insert into flags select * from fresh')
    total,volume,lo,hi,start,end=c.execute('select count(*),sum(a),min(a),max(a),min(d),max(d) from t').fetchone()
    flagged,high,h,r,f=c.execute("select count(*),total(p='High'),total(h),total(r>0),total(f>0) from flags").fetchone()
    invalid=c.execute('select count(*) from bad').fetchone()[0]
    def many(keys,sql):return [dict(zip(keys,row)) for row in c.execute(sql)]
    days=many(['date','total','alerts'],'select substr(d,1,10),count(*),count(i) from t left join flags on i=t.rowid group by 1 order by 1 desc limit 14')[::-1]
    channels=many(['name','count'],'select ch,count(*) from t group by ch order by 2 desc limit 10')
    customers=many(['customer_id','alerts','total','high','medium'],"select c,count(i),count(*),sum(p='High'),sum(p='Medium') from t left join flags on t.rowid=i group by c having count(i)>0 order by 2 desc,c limit 8")
    summary=dict(total=total,volume=round(volume,2),flagged=flagged,high=int(high),pending=flagged,invalid=invalid,days=days,channels=channels)
    data=dict(bulk=True,source='Imported CSV',rules=rules,summary=summary,rule_counts=dict(zip(RULE_LABELS,map(int,(h,r,f)))),customer_counts=customers,customerTotal=c.execute('select count(distinct c) from flags join t on t.rowid=i').fetchone()[0],delta=dict(added=added,removed=removed,shifted=shifted),ml=dict(status='unavailable',available=False,count=0,message='Large-file mode uses rules only. Isolation Forest is disabled.'),stats=dict(minimum_amount=lo,maximum_amount=hi,first_date=start[:10],last_date=end[:10],status_counts=dict(c.execute('select s,count(*) from t group by s'))))
    c.execute('delete from meta')
    c.execute('insert into meta values(?)',(json.dumps(data),))
    return data

def records(c,review=False,where='',params=(),suffix=''):
    src='flags join t on t.rowid=i' if review else 't left join flags on t.rowid=i'
    for row in c.execute('select id,c,d,a,ch,s,p,h,r,f,review from '+src+where+suffix,params):
        p,h,r,f,status=row[6:]
        reasons={}
        if h:reasons['HIGH_AMOUNT']='Amount exceeds the current threshold.'
        if r:reasons['REPEAT']=f'{r} transactions in the configured window.'
        if f:reasons['FAILED']=f'{f} failed payments in the configured window.'
        yield dict(zip(FIELDS,row),priority=p or 'None',review_status=status or 'Not flagged',reasons=reasons)

def page(c,args):
    review=args.get('view')=='review'
    offset=max(0,int(args.get('page',0)))*12
    terms=[];params=[]
    q=args.get('q','').strip().lower()
    if q:terms.append("instr(lower(id||' '||c||' '||ch),?)>0");params.append(q)
    sel=args.get('filter','All')
    if sel!='All':
        if review:terms.append('(p=? or review=?)');params.extend([sel,sel])
        elif sel=='Rule alert':terms.append('i is not null')
        else:terms.append('s=?');params.append(sel.lower())
    where=' where '+' and '.join(terms) if terms else ''
    src='flags join t on t.rowid=i' if review else 't left join flags on t.rowid=i'
    total=c.execute('select count(*) from '+src+where,params).fetchone()[0] if terms else c.execute('select count(*) from '+('flags' if review else 't')).fetchone()[0]
    order=' order by '+('p,' if review else '')+'d desc,id desc'
    return dict(total=total,rows=list(records(c,review,where,params,order+f' limit 12 offset {offset}')))

def info(c):
    data=json.loads(c.execute('select data from meta').fetchone()[0])
    data['summary']['pending']=c.execute("select count(*) from flags where review='Pending'").fetchone()[0]
    data.update(transactions=[],alerts=page(c,{'view':'review'})['rows'],invalid=bad(c,0))
    return data
def bad(c,n):
    return [dict(line=a,transaction_id=b,errors=d) for a,b,d in c.execute('select * from bad order by n limit 12 offset ?',(12*n,))]
def export(path,name):
    with closing(conn(path)) as c:
        if name=='invalid':fields=['line','transaction_id','errors']; rows=c.execute('select * from bad')
        elif name=='customers':fields=['customer_id','alerts'];rows=c.execute('select c,count(*) from flags join t on i=t.rowid group by c order by 2 desc')
        elif name=='rules':fields=['rule','triggers'];rows=((RULE_LABELS[k],v) for k,v in info(c)['rule_counts'].items())
        else:
            fields=FIELDS+['priority','alert_reasons','review_status']
            rows=([r[k] for k in FIELDS]+[r['priority'],' | '.join(r['reasons'].values()),r['review_status']] for r in records(c,name=='alerts'))
        buf=io.StringIO();w=csv.writer(buf);w.writerow(fields);yield '\ufeff'
        for row in rows:
            w.writerow([csv_safe(v) for v in row])
            if buf.tell()>65536:yield buf.getvalue();buf.seek(0);buf.truncate()
        yield buf.getvalue()
