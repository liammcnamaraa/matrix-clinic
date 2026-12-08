# Matrix Clinic

Patient management for hormone clinics, built around Matrix at-home testing.

**Live demo: https://liammcnamaraa.github.io/matrix-clinic/**

All patients are synthetic. Nothing here is real patient data.

![Today](docs/today.png)

## What it does

- **Results review.** Kit and Quest/Labcorp results land in one queue, flagged against the ranges the clinic sets. The provider writes the plan and signs.
- **EHR write-back.** Signing sends the result to the clinic's EHR over HL7 FHIR R4 (LOINC-coded Observations and a DiagnosticReport). Patients, past labs and meds can be pulled in the same way.
- **Refill gating.** Each pharmacy refill request is checked against the clinic's rules: labs current, latest result signed, hematocrit under the hold line. The prescriber signs the ones that pass in one batch. Held patients get a recheck kit automatically.
- **Kit logistics.** Kits ship on each patient's schedule and are tracked from shipment to result.
- **Patient app.** A guided test with a timed read window, refill status, and results once the provider signs.

## Try it (3 minutes)

1. **Today**: the clinic's day on one screen.
2. **Results to review → Marcus Hale**: this morning's kit shows hematocrit at 54.3%, over the clinic's hold line.
3. **Sign & send**: writes a real FHIR R4 transaction to the public [SMART Health IT sandbox](https://r4.smarthealthit.org) EHR, holds the refill, ships a recheck kit and messages the patient. Follow the link to see the record on the server.
4. **Refills**: sign every clear refill in one batch.
5. **Integrations → Import patients**: pulls synthetic patients, labs and meds from the sandbox EHR. The request log shows every live call.
6. **Patient app**: the at-home test flow.

![Review](docs/review.png)
![Signed and sent to the EHR](docs/flow-1-signed.png)

## Run it locally

Open `index.html` in a browser. It needs no build or install. The EHR calls need an internet connection.

## Notes

Demo only, not for clinical use. Flags compare results to ranges the clinic sets, and the software doesn't recommend doses. Testosterone refills are always signed by the prescriber. The Insights page uses illustrative numbers.

© 2026 Matrix Biotech Inc. All rights reserved.
