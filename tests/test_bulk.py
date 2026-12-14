import unittest, tempfile, io
from pathlib import Path
from big import build,info,conn,page
from core import DEFAULT_RULES
from contextlib import closing

class ImportTests(unittest.TestCase):
    def test_bulk(self):
        with tempfile.TemporaryDirectory() as folder:
            db=Path(folder)/'test.db'
            with (Path(__file__).resolve().parents[1]/'data/transactions.csv').open(encoding='utf-8-sig') as f:
                build(db,f,DEFAULT_RULES)
            with closing(conn(db)) as c:
                d=info(c)['summary']
                self.assertEqual((d['total'],d['flagged'],d['invalid']),(340,18,3))
                self.assertEqual(page(c,{'q':'TX-10001'})['total'],1)
                self.assertEqual(len(page(c,{'view':'review','page':'1'})['rows']),6)
