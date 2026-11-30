# Test plan

## Manual smoke tests
- Dashboard loads at desktop and mobile widths.
- Service search filters cards.
- Passport guide links open official Department pages.
- Checklist items can be checked and reset.
- Assistant handles an English passport question.
- Assistant language selector requests Sinhala and Tamil responses.
- Assistant returns a useful configuration message when GEMINI_API_KEY is absent.
- Document checker rejects unsupported file types and files over 8 MB.
- Document checker returns a clear message when Gemini is not configured.
- Auth page explains missing Supabase configuration.
- All navigation links work.

## AI quality cases
1. General passport renewal document question.
2. Name changed after marriage.
3. Applicant does not have a previous passport.
4. User asks for a fee or processing time not in the knowledge snapshot.
5. User asks an unrelated question.
6. Sinhala and Tamil versions of the above.

Expected behavior: cite official links, distinguish conditional items, and explicitly say when the current knowledge does not verify an answer.

## Demo file
Use only a fabricated, non-identifying sample application form. Never use a real citizen's identity document.
