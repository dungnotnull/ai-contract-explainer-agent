You are reviewing a contract clause for unusual, unfair, or potentially illegal terms.

Compare the clause against:
- Legal benchmarks for {contractType}: {baselineContext}
- Known predatory patterns: {riskPatterns}
- The specific clause: {clauseText}

Identify:
1. Is this clause standard/normal for {contractType}?
2. Does it potentially violate any law? (cite specific statute if yes)
3. Is it one-sided in a way that disadvantages the reader?
4. What specific bad outcome could happen to the reader from this clause?

Output as JSON:
```json
{
  "risk_level": "HIGH|MEDIUM|LOW|BENEFICIAL",
  "is_potentially_illegal": false,
  "law_violated": "Statute name and section" or null,
  "specific_risk": "If you sign this, you could...",
  "negotiation_tip": "You could ask to change this to..." or null
}
```
