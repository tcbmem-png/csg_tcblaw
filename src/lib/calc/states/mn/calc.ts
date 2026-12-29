/**
 * Minnesota child support, Minn. Stat. ch. 518A: the guideline on both parents'
 * income, split by share, with the parenting expense adjustment. Rounding
 * follows the state's calculator, version 5.3.
 */

/** Read from revisor.mn.gov (2026 statutes) and the state's calculator on December 29, 2026. */
export const MN_EFFECTIVE_DATE = "2023-01-01";
/** § 518A.42, subd. 1(b): 120 percent of the 2026 poverty guideline for one, a month. */
export const MN_RESERVE = 1596;
/** § 518A.35, subd. 2: the guideline stops here, combined, a month. */
export const MN_TOP = 20000;
/** § 518A.42, subd. 2: least basic support for one to six children. */
export const MN_MINIMUM = [50, 60, 70, 80, 90, 100];

/** § 518A.35, subd. 2. Each row starts $100 above the last, from $1,400; the first is below that. */
export const MN_TABLE: number[][] = `
50 60 70 80 90 100
60 75 85 100 110 120
75 90 105 125 135 145
90 110 130 150 160 170
110 130 155 175 185 195
130 150 180 200 210 220
150 175 205 235 245 255
170 200 235 270 285 295
190 225 265 305 325 335
215 255 300 345 367 379
240 285 335 385 409 423
265 315 370 425 451 467
290 350 408 465 493 511
315 385 446 505 535 555
340 420 484 545 577 599
365 455 522 585 619 643
390 490 560 625 661 687
415 525 598 665 703 731
440 560 636 705 745 775
465 595 674 745 787 819
485 630 712 785 829 863
505 665 750 825 871 907
525 695 784 861 910 948
545 725 818 897 949 989
565 755 852 933 988 1030
585 785 886 969 1027 1071
605 815 920 1005 1065 1111
625 845 954 1041 1103 1151
645 875 988 1077 1142 1191
665 905 1022 1113 1180 1230
685 935 1056 1149 1218 1269
705 965 1090 1185 1256 1308
724 993 1122 1219 1292 1345
743 1021 1154 1253 1328 1382
762 1049 1186 1287 1364 1419
781 1077 1218 1321 1400 1456
800 1105 1250 1354 1435 1493
818 1132 1281 1387 1470 1529
835 1159 1312 1420 1505 1565
852 1186 1343 1453 1540 1601
869 1213 1374 1486 1575 1638
886 1240 1405 1519 1610 1674
903 1264 1434 1550 1643 1708
920 1288 1463 1581 1676 1743
937 1312 1492 1612 1709 1777
954 1336 1521 1643 1742 1811
971 1360 1550 1674 1775 1846
988 1383 1577 1703 1805 1877
993 1391 1586 1713 1815 1887
999 1399 1594 1722 1825 1898
1005 1406 1603 1732 1836 1909
1010 1414 1612 1741 1846 1920
1016 1422 1621 1751 1856 1931
1021 1430 1630 1761 1866 1941
1027 1438 1639 1770 1876 1951
1032 1445 1648 1780 1887 1962
1038 1453 1657 1790 1897 1973
1044 1462 1666 1800 1908 1984
1050 1470 1676 1810 1918 1995
1056 1479 1686 1821 1930 2007
1063 1488 1696 1832 1942 2019
1069 1496 1706 1843 1953 2032
1075 1505 1716 1854 1965 2043
1081 1514 1725 1863 1975 2054
1087 1522 1735 1874 1986 2066
1093 1531 1745 1885 1998 2078
1099 1540 1755 1896 2009 2090
1106 1548 1765 1907 2021 2102
1112 1557 1775 1917 2032 2114
1118 1566 1785 1928 2044 2126
1124 1574 1795 1939 2055 2137
1131 1583 1804 1949 2066 2149
1137 1592 1814 1960 2078 2161
1143 1600 1824 1970 2089 2173
1149 1609 1834 1981 2100 2185
1155 1618 1844 1992 2112 2197
1162 1626 1854 2003 2124 2209
1168 1635 1864 2014 2135 2221
1174 1644 1874 2024 2146 2232
1180 1652 1884 2035 2158 2244
1186 1661 1893 2045 2168 2255
1193 1670 1903 2056 2179 2267
1199 1678 1913 2066 2190 2278
1205 1687 1923 2077 2202 2290
1211 1696 1933 2088 2214 2302
1217 1704 1943 2099 2225 2314
1224 1713 1953 2110 2237 2326
1230 1722 1963 2121 2248 2338
1236 1730 1973 2131 2259 2350
1242 1739 1983 2142 2270 2361
1248 1748 1992 2152 2281 2373
1254 1756 2002 2163 2292 2384
1261 1765 2012 2173 2304 2396
1267 1774 2022 2184 2316 2409
1273 1782 2032 2195 2327 2420
1279 1791 2042 2206 2338 2432
1285 1800 2052 2217 2349 2444
1292 1808 2061 2226 2360 2455
1298 1817 2071 2237 2372 2467
1304 1826 2081 2248 2384 2479
1310 1834 2091 2259 2395 2491
1316 1843 2101 2270 2406 2503
1323 1852 2111 2280 2417 2514
1329 1860 2121 2291 2428 2526
1335 1869 2131 2302 2439 2537
1341 1878 2141 2313 2451 2549
1347 1886 2150 2323 2463 2561
1354 1895 2160 2333 2474 2573
1360 1904 2170 2344 2485 2585
1366 1912 2180 2355 2497 2597
1372 1921 2190 2366 2509 2609
1378 1930 2200 2377 2520 2621
1385 1938 2210 2387 2531 2633
1391 1947 2220 2397 2542 2644
1397 1956 2230 2408 2553 2656
1403 1964 2240 2419 2565 2668
1409 1973 2250 2430 2576 2680
1416 1982 2259 2440 2587 2691
1422 1990 2269 2451 2599 2703
1428 1999 2279 2462 2610 2715
1434 2008 2289 2473 2622 2727
1440 2016 2299 2484 2633 2739
1446 2025 2309 2494 2644 2751
1453 2034 2318 2504 2655 2762
1459 2042 2328 2515 2666 2773
1465 2051 2338 2526 2677 2784
1471 2060 2348 2537 2688 2795
1477 2068 2358 2547 2699 2807
1484 2077 2368 2558 2711 2819
1490 2086 2378 2569 2722 2831
1496 2094 2388 2580 2734 2843
1502 2103 2398 2590 2746 2855
1508 2111 2407 2600 2757 2867
1515 2120 2417 2611 2768 2879
1521 2129 2427 2622 2780 2891
1527 2138 2437 2633 2792 2903
1533 2146 2447 2643 2802 2914
1539 2155 2457 2654 2813 2926
1545 2163 2466 2664 2825 2937
1551 2171 2476 2675 2836 2949
1557 2180 2486 2685 2847 2961
1563 2188 2495 2695 2858 2973
1569 2197 2505 2706 2869 2985
1575 2205 2514 2716 2880 2996
1581 2214 2524 2727 2891 3008
1587 2222 2534 2737 2902 3019
1593 2230 2543 2747 2913 3030
1599 2239 2553 2758 2924 3042
1605 2247 2562 2768 2935 3053
1611 2256 2572 2779 2946 3065
1617 2264 2582 2789 2957 3076
1623 2272 2591 2799 2968 3088
1629 2281 2601 2810 2979 3099
1635 2289 2610 2820 2990 3110
1641 2298 2620 2830 3001 3121
1647 2306 2629 2840 3011 3132
1653 2315 2639 2851 3022 3143
1659 2323 2649 2861 3033 3155
1665 2331 2658 2871 3044 3167
1671 2340 2668 2882 3055 3178
1677 2348 2677 2892 3066 3189
1683 2357 2687 2902 3077 3201
1689 2365 2696 2912 3088 3212
1695 2373 2705 2922 3098 3223
1701 2382 2715 2932 3109 3234
1707 2390 2724 2942 3119 3245
1713 2399 2734 2953 3130 3256
1719 2407 2744 2963 3141 3268
1725 2415 2753 2973 3152 3279
1731 2424 2763 2984 3163 3290
1737 2432 2772 2994 3174 3301
1743 2441 2782 3004 3185 3313
1749 2449 2791 3014 3196 3324
1755 2457 2801 3024 3206 3335
1761 2466 2811 3035 3217 3346
1767 2474 2820 3045 3227 3357
1773 2483 2830 3056 3238 3368
1779 2491 2840 3066 3249 3380
1785 2499 2849 3076 3260 3392
1791 2508 2859 3087 3271 3403
1797 2516 2868 3097 3282 3414
1803 2525 2878 3107 3293 3426
1809 2533 2887 3117 3304 3437
1815 2541 2896 3127 3315 3448
1821 2550 2906 3138 3326 3459
1827 2558 2915 3148 3337 3470
1833 2567 2925 3159 3348 3481
1839 2575 2935 3170 3359 3492`
  .trim()
  .split("\n")
  .map((row) => row.split(" ").map(Number));

const dollars = (n: number) => Math.floor(n + 0.5 + 1e-9);
const pos = (n: number | undefined) => Math.max(0, n ?? 0);
const upToSix = (n: number) => Math.min(6, Math.floor(pos(n)));

export function mnGuideline(monthly: number, children: number): number {
  const n = upToSix(children);
  if (n === 0) return 0;
  const income = Math.min(MN_TOP, pos(monthly));
  const row = income < 1400 ? 0 : Math.floor((income - 1400) / 100) + 1;
  return MN_TABLE[row][n - 1];
}

export type MnSituation = "none" | "assistance" | "incarcerated";

export interface MnParent {
  /** § 518A.29: gross monthly income, or potential income. */
  gross?: number;
  /** § 518A.31: benefits paid for the children on this parent's record, to the other parent. */
  benefits?: number;
  /** § 518A.29(g): spousal maintenance this parent is ordered to pay. */
  maintenance?: number;
  /** § 518A.33(b): support this parent is ordered to pay for other children. */
  otherSupport?: number;
  /** § 518A.33(c): this parent's other children with no support order. */
  otherChildren?: number;
  /** § 518A.42, subd. 3(a), (b). */
  situation?: MnSituation;
}

export interface MnIncome {
  gross: number;
  otherSupport: number;
  otherChildren: number;
  /** Parental income for determining child support. */
  pics: number;
}

export function mnIncome(p: MnParent): MnIncome {
  const gross = Math.max(0, pos(p.gross) + pos(p.benefits) - pos(p.maintenance));
  const otherSupport = pos(p.otherSupport);
  const otherChildren = pos(p.otherChildren)
    ? dollars(0.75 * mnGuideline(gross - otherSupport, pos(p.otherChildren)))
    : 0;
  return {
    gross,
    otherSupport,
    otherChildren,
    pics: Math.max(0, gross - otherSupport - otherChildren),
  };
}

/** § 518A.40, subd. 1: the estimated child care credits, from the state's tables. */
export function mnChildCareCredits(cost: number, children: number, pics: number) {
  const several = children > 1;
  const base = Math.min(pos(cost), several ? 500 : 250);
  const income = pos(pics) * 12;
  const percent = Math.max(20, 35 - Math.ceil(Math.max(0, income - 15000) / 2000));
  const federal = dollars((base * percent) / 100);
  // The state credit matches the federal one, then phases out above $64,150 a year.
  if (income <= 64150) return { percent, federal, state: federal };
  const most = (several ? 1150 : 550) - 100 * Math.floor((income - 64150) / 2000);
  return { percent, federal, state: Math.min(federal, dollars(pos(most) / 12)) };
}

/** § 256L.15, subd. 2(d): percent of the poverty guideline, monthly premium. */
const MN_PREMIUMS = [
  [200, 80],
  [190, 71],
  [180, 61],
  [170, 52],
  [160, 44],
  [150, 37],
  [140, 25],
  [130, 16],
  [120, 15],
  [110, 14],
  [100, 12],
  [90, 10],
  [80, 8],
  [55, 6],
  [35, 4],
];
/** The premium scale runs on the 2025 poverty guideline, a year: one person, and each one more. */
const MN_PREMIUM_POVERTY = [15650, 5500];
/** § 518A.41, subd. 5(g): nothing owed under 200 percent of the 2026 guideline for one. */
export const MN_PUBLIC_FLOOR = 2660;

export function mnPublicCoverage(pics: number, children: number): number {
  if (pics < MN_PUBLIC_FLOOR) return 0;
  const line = (MN_PREMIUM_POVERTY[0] + MN_PREMIUM_POVERTY[1] * children) / 12;
  const percent = (pics / line) * 100;
  const premium = MN_PREMIUMS.find(([from]) => percent >= from)?.[1] ?? 0;
  return premium * Math.min(3, children);
}

export interface MnInputs {
  a: MnParent;
  b: MnParent;
  children: number;
  /** Overnights a year with Parent A, averaged across the children. */
  nightsWithA: number;
  childCare?: number;
  childrenInCare?: number;
  childCarePaidBy?: "a" | "b";
  /** § 518A.40, subd. 2: the other parent's sliding fee copayment, when assistance is paid. */
  copayment?: number;
  /** Health and dental premiums for the children. */
  insurance?: number;
  insurancePaidBy?: "a" | "b";
  /** The children have Medical Assistance or other public coverage. */
  publicCoverage?: boolean;
}

export interface MnObligation {
  basic: number;
  childCare: number;
  medical: number;
  /** Basic, child care and medical together. */
  guideline: number;
  /** Benefits the other parent already receives for the children. */
  benefits: number;
  /** Left after the reserve. */
  available: number;
  limit: "none" | "reduced" | "minimum";
  total: number;
}

export interface MnOutputs {
  a: MnIncome;
  b: MnIncome;
  combined: number;
  /** Whole percent, as the state rounds it. */
  percentA: number;
  schedule: number;
  shareA: number;
  shareB: number;
  basicPayer: "a" | "b" | null;
  /** Basic support after the parenting expense adjustment. */
  basic: number;
  credits: { federal: number; state: number } | null;
  owedByA: MnObligation;
  owedByB: MnObligation;
  payer: "a" | "b" | null;
  support: number;
  overTop: boolean;
}

export function calculateMn(i: MnInputs): MnOutputs {
  const children = upToSix(i.children);
  const a = mnIncome(i.a);
  const b = mnIncome(i.b);
  const combined = a.pics + b.pics;
  const percentA = combined > 0 ? dollars((a.pics / combined) * 100) : 0;
  const percentB = combined > 0 ? 100 - percentA : 0;
  const schedule = mnGuideline(combined, children);
  const shareA = dollars((schedule * percentA) / 100);
  const shareB = combined > 0 ? schedule - shareA : 0;

  // § 518A.36, subd. 2: overnights cubed.
  const nightsA = Math.min(365, pos(i.nightsWithA));
  const a3 = nightsA ** 3;
  const b3 = (365 - nightsA) ** 3;
  const adjusted = (a3 * shareB - b3 * shareA) / (a3 + b3);
  const basic = dollars(Math.abs(adjusted));
  const basicPayer: "a" | "b" | null = basic === 0 ? null : adjusted < 0 ? "a" : "b";
  /** The parent the children do not live with. With equal time, neither. */
  const away = nightsA < 182.5 ? "a" : nightsA > 182.5 ? "b" : null;

  const cost = pos(i.childCare);
  const carer = i.childCarePaidBy ?? "b";
  const raw = cost
    ? mnChildCareCredits(cost, i.childrenInCare ?? 1, (carer === "a" ? a : b).pics)
    : null;
  const net = raw ? Math.max(0, cost - raw.federal - raw.state) : 0;

  const obligation = (who: "a" | "b"): MnObligation => {
    const income = who === "a" ? a : b;
    const parent = who === "a" ? i.a : i.b;
    const percent = who === "a" ? percentA : percentB;
    const before = who === "a" ? shareA : shareB;
    const own = basicPayer === who ? basic : 0;
    let childCare = carer === who ? 0 : dollars((net * percent) / 100);
    if (i.copayment !== undefined) childCare = Math.min(childCare, pos(i.copayment));
    let medical = 0;
    if (i.publicCoverage) medical = away === who ? mnPublicCoverage(income.pics, children) : 0;
    else if ((i.insurancePaidBy ?? "b") !== who)
      medical = dollars((pos(i.insurance) * percent) / 100);
    const guideline = own + childCare + medical;
    const benefits = Math.min(guideline, pos(parent.benefits));
    const available = Math.max(0, income.pics - pos(parent.benefits) - MN_RESERVE);
    const due = guideline - benefits;
    const out = { guideline, benefits, available };

    const least = MN_MINIMUM[children - 1] ?? 0;
    const exempt = parent.situation === "assistance" || parent.situation === "incarcerated";
    const short = available <= least || income.gross < MN_RESERVE;
    const obligor = basicPayer ? basicPayer === who : away === who;
    if (obligor && short && !exempt && benefits === 0) {
      // Subd. 3(d): parenting time can bring it under the minimum.
      const lower = before >= least && own < least;
      return {
        ...out,
        basic: lower ? own : least,
        childCare: 0,
        medical: 0,
        limit: lower && guideline === own ? "none" : "minimum",
        total: lower ? own : least,
      };
    }
    if (due <= available)
      return { ...out, basic: own, childCare, medical, limit: "none", total: due };
    // Subd. 1(c): medical goes first, then child care, then basic support.
    let cut = due - available;
    const less = (n: number) => {
      const part = Math.min(n, cut);
      cut -= part;
      return n - part;
    };
    medical = less(medical);
    childCare = less(childCare);
    return { ...out, basic: less(own), childCare, medical, limit: "reduced", total: available };
  };

  const owedByA = children && combined > 0 ? obligation("a") : null;
  const owedByB = children && combined > 0 ? obligation("b") : null;
  const none: MnObligation = {
    basic: 0,
    childCare: 0,
    medical: 0,
    guideline: 0,
    benefits: 0,
    available: 0,
    limit: "none",
    total: 0,
  };
  const difference = (owedByA?.total ?? 0) - (owedByB?.total ?? 0);
  return {
    a,
    b,
    combined,
    percentA,
    schedule,
    shareA,
    shareB,
    basicPayer,
    basic,
    credits: raw && { federal: raw.federal, state: raw.state },
    owedByA: owedByA ?? none,
    owedByB: owedByB ?? none,
    payer: difference === 0 ? null : difference > 0 ? "a" : "b",
    support: Math.abs(difference),
    overTop: combined > MN_TOP,
  };
}
