from typing import Dict, List
from fastapi import HTTPException, status

from app.schemas.waste import RecommendationResponse

SUPPORTED_CATEGORIES = ("Plastic", "Paper", "Metal", "Glass", "Organic")

RECOMMENDATIONS_DATA: Dict[str, RecommendationResponse] = {
    "Plastic": RecommendationResponse(
        category="Plastic",
        suggested_bin="Dry Recyclables Bin (Check Resin Code & Local Rules)",
        summary=(
            "Many rigid plastics (#1 PET and #2 HDPE) are widely recycled, while flexible films, "
            "multi-layer packaging, and polystyrene (#6) are often excluded by curbside programs."
        ),
        key_guidelines=[
            "Check local recycling acceptance for the resin identification code (1–7) before placing in curbside bins.",
            "Clean and dry recyclable containers thoroughly to prevent food residue from contaminating paper and cardboard in single-stream bins.",
            "Separate different plastic types where possible, and keep plastic bags or films out of standard curbside sorting machines.",
        ],
        recycling_instructions=[
            "Look for the resin code triangle on the base or label (#1 PET bottles and #2 HDPE jugs have the highest acceptance).",
            "Empty liquids completely, rinse lightly, and allow containers to air dry before binning.",
            "Re-attach plastic caps only if your local municipality specifies doing so; otherwise recycle or dispose of caps separately.",
            "Drop off clean plastic grocery bags, bubble wrap, and shrink film at dedicated retail store collection bins if available.",
        ],
        disposal_method=(
            "Place clean, locally accepted rigid plastic containers in the dry recycling bin. "
            "Dispose of non-recyclable multi-layer wrappers, greasy containers, and unaccepted resin codes in general waste."
        ),
        preparation_steps=[
            "Empty all remaining beverages, sauces, or chemicals.",
            "Rinse once with minimal water (reuse dishwater if possible) and shake dry.",
            "Flatten bulky bottles to save bin and transport space without crushing them completely flat if optical sorters require 3D shapes locally.",
            "Remove non-plastic components such as metal pumps or foil seals.",
        ],
        environmental_benefits=[
            "Reduces demand for virgin petroleum feedstocks and lowers manufacturing energy consumption.",
            "Prevents persistent microplastics and macro-litter from entering waterways and soil ecosystems.",
            "Diverts high-volume, slow-degrading polymer waste from landfills.",
        ],
        local_facility_note=(
            "Municipal Material Recovery Facilities (MRFs) vary significantly: some accept only #1 and #2 bottles/jugs, "
            "while others accept #5 tubs. Always verify your local council or hauler acceptance list."
        ),
    ),
    "Paper": RecommendationResponse(
        category="Paper",
        suggested_bin="Paper & Cardboard Recycling Bin (Keep Clean & Dry)",
        summary=(
            "Clean paper and corrugated cardboard are among the most valuable recyclable materials, "
            "provided fibers remain dry and free from grease, oil, or food contamination."
        ),
        key_guidelines=[
            "Keep paper clean and dry—wet or damp paper fibers weaken and can trigger mold across entire recycling bales.",
            "Separate contaminated paper (such as grease-soaked pizza boxes, used tissues, and food-stained napkins) from clean recyclables.",
        ],
        recycling_instructions=[
            "Flatten corrugated cardboard boxes so they stay dry and occupy less space in collection carts.",
            "Keep office paper, newspapers, magazines, and clean paperboard sleeves together in the paper/dry recycling stream.",
            "Check whether shredded paper is accepted loose or must be placed inside a sealed paper bag.",
            "Avoid placing thermal receipts, waxed cups, or plastic-laminated cartons in standard paper bins unless locally approved.",
        ],
        disposal_method=(
            "Recycle clean, dry paper and flattened cardboard in the paper/dry recyclables bin. "
            "Compost small amounts of unbleached, food-soiled paper napkins if accepted locally, or place heavily greased/laminated paper in general waste."
        ),
        preparation_steps=[
            "Remove plastic windows, bubble-mailer liners, and heavy packing tape where practical.",
            "Break down and flatten cardboard boxes before placing them in the bin.",
            "Tear off clean sections of partially soiled boxes (e.g., clean pizza box lids) for recycling and discard oily bottoms.",
            "Store paper indoors or under a closed lid until collection day to keep out rain.",
        ],
        environmental_benefits=[
            "Conserves trees, freshwater, and pulping energy compared to producing virgin paper.",
            "Recovers high-value cellulose fibers that can typically be re-pulped 5 to 7 times.",
            "Reduces methane emissions generated when paper decomposes anaerobically in landfills.",
        ],
        local_facility_note=(
            "Plastic-lined beverage cartons (Tetra Pak) and coffee cups require specialized hydrapulping facilities "
            "and are not accepted by all paper recyclers. Check local guidelines before inclusion."
        ),
    ),
    "Metal": RecommendationResponse(
        category="Metal",
        suggested_bin="Metal / Dry Recyclables Bin",
        summary=(
            "Aluminum and steel (tin) containers are infinitely recyclable without losing structural quality, "
            "making metal recovery one of the highest-impact recycling actions."
        ),
        key_guidelines=[
            "Separate aluminium and steel items if your local drop-off center sorts non-ferrous (aluminum) and ferrous (steel) metals separately.",
            "Clean containers before recycling to remove food residue, oils, and odors that attract pests or contaminate loads.",
        ],
        recycling_instructions=[
            "Rinse aluminum beverage cans, food tins, and clean aluminum foil trays before placing them in dry recycling.",
            "Balled-up clean aluminum foil (at least fist-sized) is easier for sorting screens to capture if accepted locally.",
            "Never place pressurized aerosol cans, propane cylinders, lithium batteries, or paint cans with liquid residue into standard curbside bins.",
            "Take scrap metal hardware, wires, or large metal objects to a dedicated scrap metal or civic amenity facility.",
        ],
        disposal_method=(
            "Place clean empty aluminum cans, steel food cans, and metal lids in your dry recyclables bin. "
            "Route hazardous pressurized canisters, electronics, and sharp scrap metal through designated drop-off centers."
        ),
        preparation_steps=[
            "Drain liquids and scoop out any stuck food from cans.",
            "Rinse lightly and let dry; paper labels on steel cans generally burn off safely during smelting.",
            "Tuck sharp cut tin lids inside the can and pinch the top slightly closed for collector safety.",
            "Keep small loose metal bottle caps inside a steel can crimped shut if local sorting equipment loses small items.",
        ],
        environmental_benefits=[
            "Recycling aluminum saves up to 95% of the energy needed to refine primary aluminum from bauxite ore.",
            "Recycling steel reduces iron ore mining, coal use, and industrial greenhouse gas emissions.",
            "Metals retain their properties indefinitely through repeated melting and reforming cycles.",
        ],
        local_facility_note=(
            "Some curbside programs do not accept aluminum foil, pie tins, or small metal caps under 5 cm. "
            "Verify whether single-stream or multi-stream sorting applies in your area."
        ),
    ),
    "Glass": RecommendationResponse(
        category="Glass",
        suggested_bin="Glass Recycling Bin / Bottle Bank (Check Color Rules)",
        summary=(
            "Glass bottles and jars can be recycled endlessly, but broken fragments and non-container glass "
            "(window panes, ceramics, mirrors) require separate handling to protect workers and furnace quality."
        ),
        key_guidelines=[
            "Separate glass according to local collection rules—many municipalities collect glass at drop-off bottle banks or separate by clear, green, and brown colors.",
            "Handle broken glass safely by wrapping shards in thick paper or cardboard and never placing loose broken glass in recycling bags.",
        ],
        recycling_instructions=[
            "Recycle intact food and beverage glass bottles and jars through your local curbside glass bin or community bottle bank.",
            "Do NOT mix Pyrex cookware, drinking glasses, ceramics, porcelain, mirrors, light bulbs, or window glass with bottle glass—they have different melting temperatures.",
            "Remove metal or plastic screw caps if requested by your local program (caps can often be recycled separately).",
        ],
        disposal_method=(
            "Place clean, unbroken container glass in the designated glass recycling stream or color-sorted bottle bank. "
            "Wrap broken glass securely in puncture-resistant packaging, label it clearly, and place it in general waste unless local facilities accept broken container glass."
        ),
        preparation_steps=[
            "Empty contents completely and give jars or bottles a quick rinse.",
            "Remove corks, metal lids, and plastic neck rings where practical (paper labels do not need to be scrubbed off).",
            "Sort by color (clear, amber/brown, green) when using neighborhood drop-off banks.",
            "For shattered glass, wear thick gloves, sweep carefully, and seal shards in a labeled cardboard box before disposal.",
        ],
        environmental_benefits=[
            "Reduces silica sand mining and lowers glass furnace melting temperatures when cullet is reused.",
            "Prevents heavy, non-biodegradable glass waste from taking up permanent landfill volume.",
            "Closed-loop bottle-to-bottle recycling cuts CO2 emissions and industrial energy demand.",
        ],
        local_facility_note=(
            "Several municipalities exclude glass from single-stream carts because shattered glass embeds in paper and damages sorting machinery. "
            "Check whether curbside glass collection or a dedicated glass drop-off bin is required locally."
        ),
    ),
    "Organic": RecommendationResponse(
        category="Organic",
        suggested_bin="Organic / Compost / Wet Waste Bin",
        summary=(
            "Food scraps, plant trimmings, and biodegradable organic matter should be diverted from landfills "
            "into home composting, municipal organics collection, or anaerobic digestion."
        ),
        key_guidelines=[
            "Suggest composting where appropriate—fruit/vegetable peels, coffee grounds, tea leaves, and yard trimmings make nutrient-rich compost.",
            "Separate organic waste from dry waste at the source so moisture does not ruin recyclable paper, cardboard, and plastics.",
        ],
        recycling_instructions=[
            "Use home aerobic composting (bin or tumbler) for raw fruit/vegetable scraps, eggshells, coffee grounds, and dry leaves.",
            "Use municipal green-bin organics collection (if available) for cooked food, meat, dairy, or bones, which home piles often cannot process safely.",
            "Keep all plastic produce stickers, rubber bands, twist ties, and synthetic packaging out of organic waste.",
        ],
        disposal_method=(
            "Transfer clean plant-based scraps to a home compost system or place all accepted food and yard waste "
            "into the municipal wet/organics bin. If no organics stream exists locally, compost suitable scraps at home and bag non-compostable food waste for general collection."
        ),
        preparation_steps=[
            "Remove PLU fruit stickers, plastic wrappers, and twist ties before composting.",
            "Drain excess liquids from food scraps to reduce odors and leachate.",
            "Balance 'greens' (nitrogen-rich food scraps) with 'browns' (dry leaves, shredded uncoated cardboard) in home composters.",
            "Use a covered countertop caddy lined with newspaper or locally approved compostable liners.",
        ],
        environmental_benefits=[
            "Prevents potent methane emissions produced when organic waste decomposes without oxygen in landfills.",
            "Returns valuable nutrients and organic carbon to soil, improving water retention and reducing synthetic fertilizer use.",
            "Keeps dry recyclables clean and uncontaminated, boosting overall recycling recovery rates.",
        ],
        local_facility_note=(
            "Commercial 'compostable' bioplastics (e.g., PLA cups) usually require high-temperature industrial composting facilities "
            "and will not break down properly in backyard compost bins. Check local facility acceptance first."
        ),
    ),
}


def get_recommendation_by_category(category: str) -> RecommendationResponse:
    """Return practical recycling recommendations for one of the 5 supported categories."""
    normalized = category.strip().title()
    if normalized not in RECOMMENDATIONS_DATA:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Unsupported waste category '{category}'. Supported categories: {', '.join(SUPPORTED_CATEGORIES)}.",
        )
    return RECOMMENDATIONS_DATA[normalized]


def get_all_recommendations() -> List[RecommendationResponse]:
    """Return recommendations for all five supported categories in canonical order."""
    return [RECOMMENDATIONS_DATA[cat] for cat in SUPPORTED_CATEGORIES]
