# AI study material generation

Edunime now calls the generate-study-material Supabase Edge Function. The Gemini API key is server-side only and must never be added to browser JavaScript or GitHub.

1. Create a Gemini API key in the Google AI developer console.
2. In Supabase Dashboard → Edge Functions → Secrets for project puscunszuvpugtbwehmf, add GEMINI_API_KEY.
3. The deployed function requires a valid Edunime learner session and limits generation to 8 requests per account per day.
4. Open resources.html, sign in, choose the learning level, board, class, subject and topic, then generate.
5. Verify AI material against official textbooks and syllabus documents before relying on it.

The function is deployed. AI generation will return a configuration error until the GEMINI_API_KEY secret is set.
