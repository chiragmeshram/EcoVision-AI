# Problem Statement — EcoVision AI

## Background
Rapid urbanization and rising packaging consumption have increased household and institutional waste volumes. While municipal recycling streams exist in many regions, high contamination rates—caused by wet paper, unwashed food containers, non-recyclable plastics, or mixed organic waste—reduce recovery efficiency and raise sorting costs.

## Core Problems Addressed
1. **Material Ambiguity**: Consumers often struggle to tell apart recyclable resins, laminated packaging, coated paper, and container vs. non-container glass.
2. **Improper Preparation**: Even recyclable items become unusable when placed in bins with food residue or moisture.
3. **Lack of Feedback & Tracking**: Users rarely have visibility into the types of waste they generate over time.
4. **Overgeneralized Guidance**: Generic "throw in blue bin" advice ignores local Material Recovery Facility (MRF) constraints.

## Proposed Solution
**EcoVision AI** combines computer-vision-assisted waste identification (powered by the Google Gemini Vision API on a secure Python/FastAPI backend) with a structured, practical recycling recommendation engine and personal analytics dashboard. Users upload an image of a waste item, receive an immediate classification across five core waste streams (`Plastic`, `Paper`, `Metal`, `Glass`, `Organic`), and follow clear preparation and disposal steps tailored to real-world recycling constraints.
