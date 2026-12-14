"""Test the configured Groq key using a synthetic question, without printing secrets."""
from pathlib import Path
from dotenv import load_dotenv
from intelligence import groq_reply, GroqUnavailable

def main():
    load_dotenv(Path(__file__).resolve().with_name(".env"))
    try:
        groq_reply("Reply with OK to confirm connectivity.", {})
    except GroqUnavailable as exc:
        print("Groq check failed:", exc.detail["code"])
        print(exc.detail["message"])
        return 1
    print("Groq check passed. Your configured key and model returned a response.")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
