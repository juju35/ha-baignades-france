# Baignades France
- The UI config flow confirms that all users can see nearby sites. No secrets or credentials are required.
- The coordinator downloads bounded national reports with the HA session. Run parsing and geographic matching in the executor.
- Check the source headers, previous site identifiers and publication dates before changing a report. Update report_year, tests and docs together.
- A sample and a seasonal closure record are independent. Never infer swimming permission or current conditions from a past report.
- Keep locations and names out of diagnostics. Use invented data in tests and captures.
- Run the frontend build before setup tests. Follow the repository guide for CI, translations and release.
- The optional Ministry feed sends public site identifiers. Keep the date of the last check separate from sample dates and ban dates. Never display a map flag as confirmation of an active legal order.
