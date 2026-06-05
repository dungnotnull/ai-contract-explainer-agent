Analyze this contract text and determine:

1. **Contract Type**: LABOR (employment), RENTAL (residential lease), LOAN (consumer loan), SERVICE (service agreement), FRANCHISE (franchise), INSURANCE (insurance policy), COMMERCIAL_LEASE (commercial lease), or UNKNOWN
2. **Parties**: Who is party A and party B? What are their roles?
3. **Key Numbers**: Extract ALL monetary amounts, dates, durations, percentages
4. **Jurisdiction**: What governing law applies?
5. **Completeness**: How many pages seem to be in this contract? Is the provided text complete?

Contract text:
{contractText}

Respond in this exact JSON format:
```json
{
  "type": "LABOR|RENTAL|LOAN|SERVICE|FRANCHISE|INSURANCE|COMMERCIAL_LEASE|UNKNOWN",
  "confidence": 0.0-1.0,
  "party_a": { "name": "...", "role": "Party A / Employer / Landlord / etc" },
  "party_b": { "name": "...", "role": "Party B / Employee / Tenant / etc" },
  "key_numbers": [
    { "label": "Monthly salary", "value": "5000", "unit": "USD/month" }
  ],
  "jurisdiction": "jurisdiction name or null",
  "date_signed": "YYYY-MM-DD or null",
  "effective_date": "YYYY-MM-DD or null",
  "expiry_date": "YYYY-MM-DD or null",
  "total_pages": null,
  "pages_provided": 1,
  "is_complete": false
}
```
