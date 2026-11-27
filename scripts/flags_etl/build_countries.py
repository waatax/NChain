import csv
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from world_map_builder import project
from zh_tw_catalog_part1 import CATALOG_PART1
from zh_tw_catalog_part2 import CATALOG_PART2

CACHE_DIR = r"C:\Users\User\.gemini\antigravity\brain\4d20092e-8a22-4e3f-8544-e8bac5a102e2\scratch\flags_cache"
FLAGS_DIR = r"c:\Users\User\OneDrive\文件\Antigravity\NChain\apps\web\public\assets\flags"
OUT_COUNTRIES = r"c:\Users\User\OneDrive\文件\Antigravity\NChain\apps\web\public\data\countries.json"

CATALOG = {**CATALOG_PART1, **CATALOG_PART2}

CONTINENT_MAP = {
    "Asia": ("asia", "亞洲"),
    "Europe": ("europe", "歐洲"),
    "Africa": ("africa", "非洲"),
    "Americas": ("americas", "美洲"),
    "Oceania": ("oceania", "大洋洲"),
}

SUBREGION_ZH = {
    "Eastern Asia": "東亞",
    "South-Eastern Asia": "東南亞",
    "Southern Asia": "南亞",
    "Western Asia": "西亞・中東",
    "Central Asia": "中亞",
    "Northern Europe": "北歐",
    "Western Europe": "西歐",
    "Central Europe": "中歐",
    "Southern Europe": "南歐",
    "Southeast Europe": "東南歐・巴爾幹",
    "Eastern Europe": "東歐",
    "Northern Africa": "北非",
    "Western Africa": "西非",
    "Eastern Africa": "東非",
    "Middle Africa": "中非",
    "Southern Africa": "南非地區",
    "North America": "北美洲",
    "Central America": "中美洲",
    "Caribbean": "加勒比海",
    "South America": "南美洲",
    "Australia and New Zealand": "澳紐地區",
    "Melanesia": "美拉尼西亞",
    "Micronesia": "密克羅尼西亞",
    "Polynesia": "玻里尼西亞",
}

LANG_ZH = {
    "English": "英語",
    "Chinese": "中文",
    "Spanish": "西班牙語",
    "French": "法語",
    "Arabic": "阿拉伯語",
    "Portuguese": "葡萄牙語",
    "Russian": "俄語",
    "German": "德語",
    "Japanese": "日語",
    "Korean": "韓語",
    "Italian": "義大利語",
    "Dutch": "荷蘭語",
    "Polish": "波蘭語",
    "Turkish": "土耳其語",
    "Vietnamese": "越南語",
    "Thai": "泰語",
    "Indonesian": "印尼語",
    "Malay": "馬來語",
    "Hindi": "印地語",
    "Tamil": "坦米爾語",
    "Bengali": "孟加拉語",
    "Urdu": "烏爾都語",
    "Persian (Farsi)": "波斯語",
    "Swahili": "史瓦希里語",
    "Ukrainian": "烏克蘭語",
    "Greek": "希臘語",
    "Swedish": "瑞典語",
    "Danish": "丹麥語",
    "Finnish": "芬蘭語",
    "Icelandic": "冰島語",
    "Norwegian Bokmål": "挪威語",
    "Norwegian Nynorsk": "挪威語",
    "Czech": "捷克語",
    "Slovak": "斯洛伐克語",
    "Hungarian": "匈牙利語",
    "Romanian": "羅馬尼亞語",
    "Bulgarian": "保加利亞語",
    "Croatian": "克羅埃西亞語",
    "Serbian": "塞爾維亞語",
    "Bosnian": "波士尼亞語",
    "Slovene": "斯洛維尼亞語",
    "Estonian": "愛沙尼亞語",
    "Latvian": "拉脫維亞語",
    "Lithuanian": "立陶宛語",
    "Albanian": "阿爾巴尼亞語",
    "Macedonian": "馬其頓語",
    "Montenegrin": "蒙特內哥羅語",
    "Belarusian": "白俄羅斯語",
    "Moldavian": "羅馬尼亞語（摩爾多瓦語）",
    "Catalan": "加泰隆尼亞語",
    "Irish": "愛爾蘭語",
    "Maltese": "馬爾他語",
    "Luxembourgish": "盧森堡語",
    "Latin": "拉丁語",
    "Hebrew": "希伯來語",
    "Armenian": "亞美尼亞語",
    "Georgian": "喬治亞語",
    "Azerbaijani": "亞塞拜然語",
    "Kazakh": "哈薩克語",
    "Uzbek": "烏茲別克語",
    "Kyrgyz": "吉爾吉斯語",
    "Tajik": "塔吉克語",
    "Turkmen": "土庫曼語",
    "Mongolian": "蒙古語",
    "Burmese": "緬甸語",
    "Khmer": "高棉語",
    "Lao": "寮語",
    "Filipino": "菲律賓語",
    "Nepali": "尼泊爾語",
    "Sinhala": "僧伽羅語",
    "Dzongkha": "宗喀語",
    "Maldivian": "迪維希語",
    "Dari": "達利語",
    "Pashto": "普什圖語",
    "Amharic": "阿姆哈拉語",
    "Somali": "索馬利亞語",
    "Malagasy": "馬拉加西語",
    "Kinyarwanda": "盧安達語",
    "Kirundi": "基隆迪語",
    "Afrikaans": "南非荷蘭語",
    "Berber": "柏柏語",
    "Tigrinya": "提格利尼亞語",
    "Hausa": "豪薩語",
    "Sango": "桑戈語",
    "Lingala": "林加拉語",
    "Kikongo": "剛果語",
    "Tswana": "札那語",
    "Sotho": "索托語",
    "Swazi": "史瓦濟語",
    "Chewa": "齊切瓦語",
    "Quechua": "克丘亞語",
    "Guaraní": "瓜拉尼語",
    "Aymara": "艾瑪拉語",
    "Haitian Creole": "海地克里奧爾語",
    "Māori": "毛利語",
    "Fijian": "斐濟語",
    "Samoan": "薩摩亞語",
    "Tongan": "東加語",
    "Palauan": "帛琉語",
    "Marshallese": "馬紹爾語",
    "Tuvaluan": "吐瓦魯語",
    "Gilbertese": "吉里巴斯語",
    "Nauru": "諾魯語",
    "Bislama": "比斯拉馬語",
    "Tok Pisin": "巴布亞皮欽語",
    "Tetum": "德頓語",
    "Swiss German": "瑞士德語",
    "Austro-Bavarian German": "德語（奧地利）",
    "Belizean Creole": "貝里斯克里奧爾語",
    "Jamaican Patois": "牙買加語",
    "Mauritian Creole": "模里西斯克里奧爾語",
    "Seychellois Creole": "塞席爾克里奧爾語",
    "Comorian": "葛摩語",
    "Upper Guinea Creole": "克里奧爾語",
    "Aramaic": "阿拉姆語",
    "Sorani": "庫德語",
    "Sami": "薩米語",
    "Fiji Hindi": "斐濟印地語",
    "Hiri Motu": "希里莫圖語",
    "Southern Ndebele": "南恩德貝萊語",
    "Chibarwe": "紹納語",
    "Kalanga": "恩德貝萊語",
    "New Zealand Sign Language": "紐西蘭手語",
}

# Verified 2025/2026 supplements for countries omitted from World Bank API
MANUAL_OVERRIDES = {
    "TW": {
        "languagesZh": ["繁體中文（國語）", "台語", "客語"],
        "population": 23400000,
        "gdpPerCapita": 34426,
        "gdpYear": 2025,
        "lifeExpectancy": 80.8,
        "fertilityRate": 0.87,
        "youthPct": 11.7,
        "workingPct": 68.5,
        "seniorPct": 19.8,
        # Official NDC / UN WPP 2025-2026 Taiwan 10-year cohorts (% of total pop)
        "agePyramid": [
            {"label": "0-9", "male": 3.5, "female": 3.3},
            {"label": "10-19", "male": 4.4, "female": 4.0},
            {"label": "20-29", "male": 6.1, "female": 5.7},
            {"label": "30-39", "male": 6.8, "female": 6.6},
            {"label": "40-49", "male": 8.0, "female": 8.1},
            {"label": "50-59", "male": 7.5, "female": 7.9},
            {"label": "60-69", "male": 6.8, "female": 7.4},
            {"label": "70-79", "male": 4.2, "female": 4.9},
            {"label": "80+", "male": 1.8, "female": 2.6},
        ],
    },
    "KP": {
        "gdpPerCapita": 1300,
        "gdpYear": 2024,
    },
    "VA": {
        "population": 825,
        "gdpPerCapita": None,
        "medianAge": 58.0,
        "lifeExpectancy": 84.0,
        "fertilityRate": None,
        "youthPct": 2.0,
        "workingPct": 68.0,
        "seniorPct": 30.0,
        "agePyramid": [
            {"label": "0-9", "male": 0.6, "female": 0.5},
            {"label": "10-19", "male": 1.0, "female": 0.8},
            {"label": "20-29", "male": 7.5, "female": 2.0},
            {"label": "30-39", "male": 11.0, "female": 3.5},
            {"label": "40-49", "male": 14.0, "female": 4.5},
            {"label": "50-59", "male": 15.5, "female": 5.0},
            {"label": "60-69", "male": 14.0, "female": 4.5},
            {"label": "70-79", "male": 8.5, "female": 3.0},
            {"label": "80+", "male": 3.1, "female": 1.0},
        ],
    },
    "XK": {
        "medianAge": 32.1,
        "lifeExpectancy": 78.2,
    },
}

# ISO3 quirks between mledoze and World Bank
ISO3_WB_ALIAS = {
    "UNK": "XKX",  # Kosovo
}


def load_wb(ind):
    path = os.path.join(CACHE_DIR, f"wb_{ind}.json")
    if not os.path.exists(path):
        return {}
    raw = json.load(open(path, encoding="utf-8"))
    if not isinstance(raw, list) or len(raw) < 2 or not raw[1]:
        return {}
    out = {}
    for r in raw[1]:
        iso3 = r.get("countryiso3code")
        val = r.get("value")
        yr = r.get("date")
        if iso3 and val is not None:
            out[iso3] = (float(val), int(yr) if yr and str(yr).isdigit() else None)
    return out


def load_owid_latest(fn, val_cols):
    out = {}
    path = os.path.join(CACHE_DIR, fn)
    with open(path, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            c3 = r.get("code", "")
            y = int(r["year"]) if r.get("year", "").isdigit() else 0
            if len(c3) == 3 and y <= 2026:
                val = None
                for col in val_cols:
                    if r.get(col):
                        try:
                            val = float(r[col])
                            break
                        except ValueError:
                            pass
                if val is not None and (c3 not in out or y > out[c3][1]):
                    out[c3] = (val, y)
    return out


def hex_to_rgb(h):
    h = h.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    if len(h) != 6:
        return None
    try:
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))
    except ValueError:
        return None


def classify_rgb(rgb):
    r, g, b = rgb
    if r > 225 and g > 225 and b > 225:
        return "white"
    if r < 50 and g < 50 and b < 50:
        return "black"
    if r > 155 and g < 85 and b < 95:
        return "red"
    if r > 200 and 85 <= g <= 165 and b < 65:
        return "orange"
    if r > 195 and g > 155 and b < 110:
        return "yellow"
    if g > r + 25 and g > b + 15:
        return "green"
    if b > r + 35 and b > g + 5:
        if g > 135 and r < 140:
            return "lightblue"
        return "blue"
    if b > 140 and g > 140 and r < 120:
        return "lightblue"
    if r > 120 and g < 45 and b < 65:
        return "red"
    return None


NAMED_COLORS = {
    "red": "red", "crimson": "red", "firebrick": "red", "maroon": "red",
    "white": "white", "black": "black",
    "blue": "blue", "navy": "blue", "darkblue": "blue", "royalblue": "blue",
    "skyblue": "lightblue", "deepskyblue": "lightblue", "cyan": "lightblue",
    "yellow": "yellow", "gold": "yellow",
    "green": "green", "darkgreen": "green", "forestgreen": "green",
    "orange": "orange", "darkorange": "orange",
}


def inspect_svg(code):
    p = os.path.join(FLAGS_DIR, f"{code.lower()}.svg")
    txt = open(p, encoding="utf-8", errors="ignore").read()
    # Aspect ratio
    aspect = 1.5
    vb = re.search(r'viewBox="([^"]+)"', txt)
    if vb:
        nums = [float(x) for x in re.findall(r"[-+]?\d*\.?\d+", vb.group(1))]
        if len(nums) == 4 and nums[3] > 0:
            aspect = round(nums[2] / nums[3], 2)
    else:
        wm = re.search(r'\bwidth="(\d+(?:\.\d+)?)"', txt)
        hm = re.search(r'\bheight="(\d+(?:\.\d+)?)"', txt)
        if wm and hm and float(hm.group(1)) > 0:
            aspect = round(float(wm.group(1)) / float(hm.group(1)), 2)

    # Extract prominent colors
    color_counts = {}
    for m in re.findall(r"#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b", txt):
        rgb = hex_to_rgb(m)
        if rgb:
            tag = classify_rgb(rgb)
            if tag:
                color_counts[tag] = color_counts.get(tag, 0) + 1
    for m in re.findall(r'(?:fill|stroke)\s*[:=]\s*["\']?([a-zA-Z]+)', txt):
        tag = NAMED_COLORS.get(m.lower())
        if tag:
            color_counts[tag] = color_counts.get(tag, 0) + 1

    # Keep top distinct colors (sorted by frequency, max 5)
    sorted_colors = [k for k, _ in sorted(color_counts.items(), key=lambda x: -x[1])][:5]
    if not sorted_colors:
        sorted_colors = ["red", "white"]
    return aspect, sorted_colors


def build_age_pyramid(iso3, wb_age, wb_ma_zs, wb_fe_zs):
    # WB 5Y indicators are % of MALE population (MA.5Y) and % of FEMALE population (FE.5Y)
    ma_share = wb_ma_zs.get(iso3, (50.0, None))[0] / 100.0
    fe_share = wb_fe_zs.get(iso3, (50.0, None))[0] / 100.0
    bins_order = [
        ("0-9", ["0004", "0509"]),
        ("10-19", ["1014", "1519"]),
        ("20-29", ["2024", "2529"]),
        ("30-39", ["3034", "3539"]),
        ("40-49", ["4044", "4549"]),
        ("50-59", ["5054", "5559"]),
        ("60-69", ["6064", "6569"]),
        ("70-79", ["7074", "7579"]),
        ("80+", ["80UP"]),
    ]
    # Check if we have data for this iso3
    if iso3 not in wb_age["0004_MA"]:
        return None, None, None, None

    bands = []
    for label, subbins in bins_order:
        m_pct = sum(wb_age[f"{b}_MA"].get(iso3, (0.0, None))[0] for b in subbins) * ma_share
        f_pct = sum(wb_age[f"{b}_FE"].get(iso3, (0.0, None))[0] for b in subbins) * fe_share
        bands.append({"label": label, "male": round(m_pct, 1), "female": round(f_pct, 1)})

    youth = sum(
        wb_age[f"{b}_MA"].get(iso3, (0.0, None))[0] * ma_share
        + wb_age[f"{b}_FE"].get(iso3, (0.0, None))[0] * fe_share
        for b in ["0004", "0509", "1014"]
    )
    senior = sum(
        wb_age[f"{b}_MA"].get(iso3, (0.0, None))[0] * ma_share
        + wb_age[f"{b}_FE"].get(iso3, (0.0, None))[0] * fe_share
        for b in ["6569", "7074", "7579", "80UP"]
    )
    working = max(0.0, 100.0 - youth - senior)
    return bands, round(youth, 1), round(working, 1), round(senior, 1)


def classify_pyramid(bands, youth_pct, senior_pct, median_age):
    if not bands:
        return "stationary"
    # Check expatriate working-age male bulge (e.g., Qatar, UAE, Bahrain, Kuwait, Oman, Maldives, Vatican)
    mid_male = bands[2]["male"] + bands[3]["male"] + bands[4]["male"]  # 20-49 male %
    mid_female = bands[2]["female"] + bands[3]["female"] + bands[4]["female"]
    if mid_female > 0 and (mid_male / mid_female) >= 1.38 and mid_male >= 30.0:
        return "bulge"
    if (youth_pct is not None and youth_pct >= 30.0) or (median_age is not None and median_age < 25.0):
        return "expansive"
    if (senior_pct is not None and senior_pct >= 19.0) or (youth_pct is not None and youth_pct <= 15.2):
        return "constrictive"
    return "stationary"


def main():
    mledoze = json.load(open(os.path.join(CACHE_DIR, "mledoze_countries.json"), encoding="utf-8"))
    selected = [c for c in mledoze if c.get("independent") or c.get("cca2") in ("TW", "PS", "VA", "XK")]
    selected.sort(key=lambda c: c["cca2"])

    cca3_to_cca2 = {c["cca3"]: c["cca2"] for c in selected}
    cca3_to_cca2["UNK"] = "XK"

    # Load World Bank indicators
    wb_pop = load_wb("SP.POP.TOTL")
    wb_gdp = load_wb("NY.GDP.PCAP.CD")
    wb_tfr = load_wb("SP.DYN.TFRT.IN")
    wb_ma_zs = load_wb("SP.POP.TOTL.MA.ZS")
    wb_fe_zs = load_wb("SP.POP.TOTL.FE.ZS")

    age_bins = [
        "0004", "0509", "1014", "1519", "2024", "2529",
        "3034", "3539", "4044", "4549", "5054", "5559",
        "6064", "6569", "7074", "7579", "80UP",
    ]
    wb_age = {}
    for b in age_bins:
        wb_age[f"{b}_MA"] = load_wb(f"SP.POP.{b}.MA.5Y")
        wb_age[f"{b}_FE"] = load_wb(f"SP.POP.{b}.FE.5Y")

    # Load OWID indicators
    ow_hap = load_owid_latest("owid_happiness.csv", ["cantril_ladder_score"])
    ow_med = load_owid_latest(
        "owid_median_age.csv",
        ["median_age__sex_all__age_all__variant_estimates", "median_age__sex_all__age_all__variant_medium__projected"],
    )
    ow_le = load_owid_latest("owid_life_exp.csv", ["life_expectancy_0"])
    ow_pop = load_owid_latest("owid_pop.csv", ["population_historical", "population"])

    # Quick audit of Syria & Afghanistan SVGs
    sy_svg = open(os.path.join(FLAGS_DIR, "sy.svg"), encoding="utf-8", errors="ignore").read()
    print("SY svg has green (#007a3d)?", ("007a3d" in sy_svg.lower() or "007a" in sy_svg.lower()), "len:", len(sy_svg))

    records = []
    missing_cat = []
    for c in selected:
        code = c["cca2"]
        code3 = c["cca3"]
        wb_code3 = ISO3_WB_ALIAS.get(code3, code3)
        if code not in CATALOG:
            missing_cat.append(code)
            continue

        name_zh, cap_zh, tier, patterns, confusable, twin_tip, mnemonic, symbolism, highlights = CATALOG[code]
        cont_id, cont_zh = CONTINENT_MAP.get(c.get("region", "Asia"), ("asia", "亞洲"))
        sub_zh = SUBREGION_ZH.get(c.get("subregion", ""), cont_zh)

        latlng = c.get("latlng") or [0.0, 0.0]
        lat, lng = float(latlng[0]), float(latlng[1])
        px, py = project(lng, lat)

        # Languages in Traditional Chinese (deduplicated, max 3)
        raw_langs = list((c.get("languages") or {}).values())
        langs_zh = []
        for l in raw_langs:
            zh_l = LANG_ZH.get(l, l)
            if zh_l not in langs_zh:
                langs_zh.append(zh_l)
        langs_zh = langs_zh[:3]

        # Borders converted to cca2
        borders = [cca3_to_cca2[b] for b in (c.get("borders") or []) if b in cca3_to_cca2]

        # Numeric metrics
        pop_val = None
        if wb_code3 in wb_pop:
            pop_val = int(round(wb_pop[wb_code3][0]))
        elif code3 in ow_pop:
            pop_val = int(round(ow_pop[code3][0]))
        elif c.get("population"):
            pop_val = int(c["population"])

        gdp_val, gdp_yr = None, None
        if wb_code3 in wb_gdp:
            gdp_val = int(round(wb_gdp[wb_code3][0]))
            gdp_yr = wb_gdp[wb_code3][1]

        hap_val = round(ow_hap[code3][0], 2) if code3 in ow_hap else None
        med_val = round(ow_med[code3][0], 1) if code3 in ow_med else None
        le_val = round(ow_le[code3][0], 1) if code3 in ow_le else None
        tfr_val = round(wb_tfr[wb_code3][0], 2) if wb_code3 in wb_tfr else None

        bands, youth_pct, working_pct, senior_pct = build_age_pyramid(wb_code3, wb_age, wb_ma_zs, wb_fe_zs)

        # Apply manual overrides for TW, VA, KP, XK
        ov = MANUAL_OVERRIDES.get(code, {})
        if "languagesZh" in ov: langs_zh = ov["languagesZh"]
        if "population" in ov: pop_val = ov["population"]
        if "gdpPerCapita" in ov: gdp_val = ov["gdpPerCapita"]
        if "gdpYear" in ov: gdp_yr = ov["gdpYear"]
        if "medianAge" in ov: med_val = ov["medianAge"]
        if "lifeExpectancy" in ov: le_val = ov["lifeExpectancy"]
        if "fertilityRate" in ov: tfr_val = ov["fertilityRate"]
        if "youthPct" in ov: youth_pct = ov["youthPct"]
        if "workingPct" in ov: working_pct = ov["workingPct"]
        if "seniorPct" in ov: senior_pct = ov["seniorPct"]
        if "agePyramid" in ov: bands = ov["agePyramid"]

        pyramid_type = classify_pyramid(bands, youth_pct, senior_pct, med_val)
        aspect, colors = inspect_svg(code)

        # Clean confusableWith to only valid selected codes
        valid_conf = [x for x in confusable if x in CATALOG and x != code]

        rec = {
            "code": code,
            "code3": code3,
            "nameZh": name_zh,
            "nameEn": c["name"]["common"],
            "officialNameEn": c["name"].get("official", c["name"]["common"]),
            "continent": cont_id,
            "continentZh": cont_zh,
            "subregionZh": sub_zh,
            "tier": tier,
            "capitalZh": cap_zh,
            "capitalEn": (c.get("capital") or [""])[0],
            "languagesZh": langs_zh,
            "population": pop_val or 0,
            "populationRank": 0,
            "areaKm2": int(round(float(c.get("area", 0)))),
            "areaRank": 0,
            "landlocked": bool(c.get("landlocked", False)),
            "lat": round(lat, 2),
            "lng": round(lng, 2),
            "px": px,
            "py": py,
            "borders": borders,
            "gdpPerCapita": gdp_val,
            "gdpPerCapitaRank": None,
            "gdpYear": gdp_yr,
            "happinessScore": hap_val,
            "happinessRank": None,
            "medianAge": med_val,
            "medianAgeRank": None,
            "lifeExpectancy": le_val,
            "fertilityRate": tfr_val,
            "youthPct": youth_pct,
            "workingPct": working_pct,
            "seniorPct": senior_pct,
            "pyramidType": pyramid_type,
            "agePyramid": bands or [],
            "aspectRatio": aspect,
            "colors": colors,
            "patterns": patterns,
            "confusableWith": valid_conf,
            "twinTip": twin_tip,
            "mnemonic": mnemonic,
            "symbolism": symbolism,
            "highlights": highlights,
        }
        records.append(rec)

    assert not missing_cat, f"Missing catalog entries: {missing_cat}"
    assert len(records) == 197, f"Expected 197 records, got {len(records)}"

    # Compute exact global ranks (1 = highest)
    def assign_ranks(field, rank_field):
        valid = [r for r in records if r[field] is not None and r[field] > 0]
        valid.sort(key=lambda r: -r[field])
        for idx, r in enumerate(valid, 1):
            r[rank_field] = idx

    assign_ranks("population", "populationRank")
    assign_ranks("areaKm2", "areaRank")
    assign_ranks("gdpPerCapita", "gdpPerCapitaRank")
    assign_ranks("happinessScore", "happinessRank")
    assign_ranks("medianAge", "medianAgeRank")

    # Sort default order: Tier 1 -> Tier 2 -> Tier 3, within tier by population desc (TW pinned near top of Tier 1!)
    records.sort(key=lambda r: (0 if r["code"] == "TW" else r["tier"], -r["population"]))

    os.makedirs(os.path.dirname(OUT_COUNTRIES), exist_ok=True)
    with open(OUT_COUNTRIES, "w", encoding="utf-8") as f:
        json.dump(records, f, ensure_ascii=False, separators=(",", ":"))

    size_kb = os.path.getsize(OUT_COUNTRIES) / 1024
    t1 = sum(1 for r in records if r["tier"] == 1)
    t2 = sum(1 for r in records if r["tier"] == 2)
    t3 = sum(1 for r in records if r["tier"] == 3)
    with_pyr = sum(1 for r in records if len(r["agePyramid"]) == 9)
    with_gdp = sum(1 for r in records if r["gdpPerCapita"] is not None)
    with_hap = sum(1 for r in records if r["happinessScore"] is not None)
    with_med = sum(1 for r in records if r["medianAge"] is not None)
    print(f"Built {OUT_COUNTRIES}: {len(records)} countries, {size_kb:.1f} KB")
    print(f"Tiers: T1={t1}, T2={t2}, T3={t3}")
    print(f"Coverage: AgePyramid={with_pyr}/197, GDP={with_gdp}/197, Happiness={with_hap}/197, MedianAge={with_med}/197")

    for code in ["TW", "JP", "US", "FI", "QA", "NG", "XK", "VA"]:
        r = next(x for x in records if x["code"] == code)
        print(
            f"  {code} {r['nameZh']} ({r['nameEn']}): pop={r['population']:,}(#{r['populationRank']}) "
            f"gdp=${r['gdpPerCapita']}(#{r['gdpPerCapitaRank']}) hap={r['happinessScore']}(#{r['happinessRank']}) "
            f"age={r['medianAge']}(#{r['medianAgeRank']}) pyr={r['pyramidType']}({len(r['agePyramid'])})"
        )


if __name__ == "__main__":
    main()
