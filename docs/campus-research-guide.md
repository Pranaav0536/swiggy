# FoodTrust Campus Research & Validation Guide

## Research Integrity Principle

All primary research metrics displayed in the FoodTrust Research Dashboard must come from **genuine student survey responses, CSV imports of collected campus forms, or documented student interviews**. Simulated or test-fixture records must never be presented as genuine campus research.

---

## A. Student Survey Instrument (Non-Leading Questions)

1. **Ordering Frequency**: *How often do you order meals through food delivery apps during a typical academic week?*
   - Options: Rarely (less than once a week) | 1–2 times/week | 3–5 times/week | 6+ times/week
2. **Food Affordability (Typical Spend)**: *What is your typical budget per meal when ordering food online?*
   - Options: Under ₹100 | ₹100–₹150 | ₹151–₹250 | Above ₹250
3. **Restaurant Discovery Behaviour**: *How do you usually discover restaurants when ordering everyday meals?*
   - Options: App search & budget filters | Friend/hostel recommendations | Previously ordered list | Discounts & offers tab | Campus word-of-mouth
4. **Factors Influencing Restaurant Selection** *(multi-select)*: *Which factors influence your choice when picking a restaurant?*
   - Options: Price & discounts | Delivery time | Star rating | Portion size | Hygiene / kitchen cleanliness info | Past personal experience
5. **Trust in Restaurant Ratings**: *To what extent do you feel existing star ratings tell you about a restaurant's kitchen hygiene and food safety?*
   - Options: Not at all | Slightly | Moderately | Very much | Unsure
6. **Food Hygiene Awareness**: *Before placing an order, how often do you check whether a restaurant has a valid FSSAI licence or hygiene rating?*
   - Options: Never | Rarely | Sometimes | Often | Always
7. **Food-Quality Incidents**: *In the past 3 months, have you experienced any food-quality or packaging issue with a delivery order?*
   - Options: No issues | Packaging leak / tampering | Stale or spoiled food | Foreign object | Suspected hygiene-related illness | Other
8. **Complaint Resolution Experience**: *If you reported a food-quality issue, how satisfied were you with the resolution process?*
   - Options: Not applicable (never reported) | Very dissatisfied | Dissatisfied | Neutral | Satisfied | Very satisfied
9. **Interest in Verified Food-Safety Information**: *How useful would verified, clearly sourced food-safety information (e.g., FSSAI status, official hygiene rating, improvement history) be when choosing an affordable restaurant?*
   - Options: Not useful | Slightly useful | Moderately useful | Very useful | Essential
10. **Feature Preferences** *(multi-select)*: *Which of the following features, if any, would you find most helpful?*
    - Options: FSSAI & hygiene verification badge | Verified restaurant improvement history | Photo-supported quality reporting | Complaint status tracking | Affordable + verified filter

---

## B. Semi-Structured Student Interview Guide

Use this guide for 10–15 minute 1-on-1 interviews with hostel/day-scholar students:

1. **Routine & Budget**: "Walk me through the last time you ordered an affordable meal on campus. How did you pick the place?"
2. **Uncertainty & Trade-offs**: "When ordering from a budget restaurant you haven't tried before, what questions or concerns, if any, come to mind?"
3. **Past Incidents**: "Tell me about a time an order didn't meet your expectations in terms of quality, packaging, or hygiene. What did you do next?"
4. **Post-Complaint Feedback**: "Did you feel your feedback led to any visible change at the restaurant, or did you simply stop ordering there?"
5. **Transparency Expectations**: "What kind of food-safety information would you actually trust, and what would make you skeptical?"

---

## C. CSV Import Schema

Columns (header row required):
`respondent_id,ordering_frequency,typical_budget,discovery_method,selection_factors,rating_trust_hygiene,hygiene_check_frequency,quality_incident,complaint_resolution,safety_info_interest,feature_preferences,qualitative_note`

Use semicolons (`;`) to separate multiple values in `selection_factors` and `feature_preferences`.
