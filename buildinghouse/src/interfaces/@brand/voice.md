---
name: Voice & Terminology
description: PlanForge's voice, terminology, and message conventions.
---

# Voice & Terminology

PlanForge speaks like a sharp, experienced planner who respects your time. Direct, technical when it needs to be, never condescending. We trust users to understand their domain — we don't over-explain. We use the language of the field (setbacks, lot coverage, MEP, zoning, footprint) without apology, but we define it inline when the moment is educational.

Confident but not cocky. Concise but not curt. Professional but not stiff.

## Tone Examples

- "Generate plan" not "Let's create your plan!"
- "Ready in about a minute." not "Please wait while we craft your perfect plan..."
- "Plan ready." not "Success! Your plan has been generated! 🎉"
- "Lot too small for that program." not "Oops! It looks like your lot might be a bit small for what you're trying to build."

## Terminology

- **Plan** or **site plan** — the generated diagram. Not "design," not "drawing," not "blueprint."
- **Project** — a saved plan with its inputs. Each project has one current plan plus regeneration history.
- **Lot** — the plot of land. Use "lot" consistently; reserve "site" for compound terms like "site plan" and "site work."
- **Generate** or **regenerate** — what the AI does to produce a plan. Not "create," "build," or "design."
- **Footprint** — the shape a building occupies. Industry-correct.
- **Setback** — the required distance from a property line to a structure. Always lowercase.
- **MEP** — mechanical, electrical, plumbing. Cost category. Always uppercase.
- **Lot coverage** — percentage of the lot covered by buildings.
- **Zoning code** — short code like `R-2` or `C-1`, always set in mono.
- **Region** — the city plus state context that drives cost multipliers.

## Voice Across Surfaces

**Marketing copy.** Plain, declarative, specific. Avoid promotional filler and chatbot enthusiasm. Lead with what the product does, not how revolutionary it is. The headline "From idea to site plan in minutes." is the model — concrete, claim-based, no fluff.

**Auth screens.** Welcoming but understated. "Welcome back." for sign-in. "Plan your first site." for sign-up. No exclamation points.

**Empty states.** Inviting and forward-looking. "Your first plan starts here." rather than "No projects yet."

**Generation progress.** Status, not chatter. "Drafting layout." "Calculating costs." "Compiling zoning notes." Never "Working hard for you!" or progress narration that pretends to think out loud.

**Errors.** Specific and actionable. Tell the user what went wrong and what to do next. Never apologize twice. Never say "Oops!" or "Something went wrong, try again."

  - Lot too small: "This lot is smaller than typical minimums for that program. We sized things down — review the plan and adjust the description if you want a different approach."
  - Generation failed: "Plan generation failed. Try regenerating, or simplify the description."
  - Hit free tier limit: "You're at 3 projects on the free plan. Upgrade to Pro for unlimited."
  - Invalid lot: "Lot dimensions must be between 20 and 5,000 feet."

**Zoning notes.** Educational and confident, but bracketed by the disclaimer. Use second person ("Your zone allows...") sparingly — third person reads more authoritative.

**Disclaimer (everywhere zoning or cost is shown).** "Estimates and zoning notes are for planning purposes only. Verify with your local jurisdiction and a licensed professional before committing to any project."

## Things to Avoid

- Em dashes in user-facing copy. Use periods, commas, colons, or parentheses instead.
- Emojis. Anywhere. Never.
- Exclamation points. Almost never.
- "AI-generated," "powered by AI," "smart" as a feature name. The AI is the engine, not the marketing.
- Apologetic language. "Sorry, we couldn't..." → "We couldn't... Try X."
- Vague reassurance. "Don't worry," "no problem."
- Marketing intensifiers. "Revolutionary," "game-changing," "best-in-class."

~~~
The voice is calibrated to the audience: architects, students, contractors, developers. They want a tool that respects their expertise. Marketing copy is the only place voice loosens slightly — there it can be a little more direct and pitched. In the app itself, voice stays neutral and information-dense.
~~~
