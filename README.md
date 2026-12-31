# Aviva Groq Concierge

Server-side chat API for the Aviva Shopify theme. The theme chatbot (bottom-right) calls this service; your **Groq API key stays on the server**, never in the theme zip.

## Quick start

1. Create a free key at [console.groq.com](https://console.groq.com/).
2. `cd grok-concierge` (folder name kept for compatibility)
3. `npm install`
4. Set `GROQ_API_KEY` and point `SUPPORT_EMAIL` to the store inbox.
5. `npm start` (local) or deploy to Railway / Render / Fly / any Node host with HTTPS
6. In Shopify Admin → Online Store → Themes → Customize → Theme settings → **Aviva Concierge (Groq)**, paste your public HTTPS URL (no trailing slash), e.g. `https://aviva-concierge.onrender.com`

Default model is **`openai/gpt-oss-120b`** (Llama models were decommissioned on Groq). Override with `GROQ_MODEL` if needed (`openai/gpt-oss-20b` or `qwen/qwen3.6-27b`).

The theme posts to `{endpoint}/chat`.

## Behaviour

- Answers from `src/faq.json` plus optional live Shopify products (`SHOPIFY_*` env vars).
- Unanswered questions return the configured support email. Do not enable a phone fallback in the storefront widget.
- Deploy one instance per merchant. Set STORE_NAME, SUPPORT_EMAIL, ALLOWED_ORIGIN and STORE_FAQ_JSON (an array of objects with title, content and url). Custom stores start with no bundled FAQ. Only approved FAQs and Shopify catalog data ground replies.

## Optional Shopify app proxy

If you also use the theme app extension under `extensions/`, configure an app proxy to this server. For a plain theme zip upload, the HTTPS endpoint URL in theme settings is enough (CORS is enabled via `ALLOWED_ORIGIN`).
