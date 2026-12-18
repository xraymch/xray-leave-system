/* ==================== LMS ADVANCED ANALYTICS MODULE (lms-analytics.js v2.1) ====================
 * 0 Extra Cloud Reads — คำนวณจาก db ในหน่วยความจำทั้งหมด ไม่พึ่งพาไลบรารีภายนอก (Offline 100%)
 * ครอบคลุม: สมมติฐานทางสถิติ (H0/H1), ตัวสถิติทดสอบ, p-value / BH FDR q-value, Effect Size,
 *           Confidence Interval (Wilson / t-CI / Deterministic Bootstrap), ดัชนีความน่าเชื่อถือ
 *           และอภิธานคำจำกัดความ + สูตรคำนวณภาษาไทย
 * รองรับทั้งระบบหลัก และโหมด Sandbox (อิง getSystemDateObj / getSystemNow)
 * ================================================================================================= */
(function () {
    'use strict';

    const MONTH_SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
    const WEEKDAY_TH = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
    const WEEKDAY_SHORT = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];

    const esc = (s) => {
        if (typeof escapeHTML === 'function') return escapeHTML(s);
        return String(s ?? '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    };

    const safeNum = (v) => {
        const n = Number(v);
        return Number.isFinite(n) ? n : 0;
    };

    const round1 = (v) => Math.round(safeNum(v) * 10) / 10;
    const round2 = (v) => Math.round(safeNum(v) * 100) / 100;
    const round3 = (v) => Math.round(safeNum(v) * 1000) / 1000;

    function fmtP(p) {
        if (p === null || !Number.isFinite(p)) return '-';
        if (p < 0.0001) return '< 0.0001';
        return p.toFixed(4);
    }

    function parseYMD(dateStr) {
        const parts = String(dateStr || '').split('-').map(Number);
        if (parts.length !== 3 || parts.some(isNaN)) return null;
        return new Date(parts[0], parts[1] - 1, parts[2]);
    }

    function addDaysStr(baseDateStr, offsetDays) {
        const d = parseYMD(baseDateStr);
        if (!d) return baseDateStr;
        d.setDate(d.getDate() + offsetDays);
        return getLocalDateStr(d);
    }

    function diffDays(fromStr, toStr) {
        const a = parseYMD(fromStr);
        const b = parseYMD(toStr);
        if (!a || !b) return 0;
        return Math.round((b.getTime() - a.getTime()) / 86400000);
    }

    // ==================== PURE-JS STATISTICAL ENGINE (OFFLINE) ====================
    function getPercentile(sortedArr, p) {
        if (!sortedArr.length) return 0;
        const pos = (sortedArr.length - 1) * p;
        const base = Math.floor(pos);
        const rest = pos - base;
        return sortedArr[base + 1] !== undefined
            ? sortedArr[base] + rest * (sortedArr[base + 1] - sortedArr[base])
            : sortedArr[base];
    }

    function calcMean(arr) {
        if (!arr.length) return 0;
        return arr.reduce((s, x) => s + x, 0) / arr.length;
    }

    function calcSD(arr, mean) {
        if (arr.length < 2) return 0;
        const m = mean !== undefined ? mean : calcMean(arr);
        const ss = arr.reduce((s, x) => s + Math.pow(x - m, 2), 0);
        return Math.sqrt(ss / (arr.length - 1));
    }

    // Adjusted Fisher-Pearson sample skewness (G1)
    function calcSkewness(arr, mean, sd) {
        const n = arr.length;
        if (n < 3 || sd <= 0) return null;
        const m3 = arr.reduce((s, x) => s + Math.pow((x - mean) / sd, 3), 0);
        return (n / ((n - 1) * (n - 2))) * m3;
    }

    function zForAlpha(alpha) {
        if (Math.abs(alpha - 0.01) < 1e-6) return 2.57583;
        if (Math.abs(alpha - 0.10) < 1e-6) return 1.64485;
        return 1.95996; // 0.05
    }

    function tCritical(df, alpha) {
        const z = zForAlpha(alpha);
        if (df <= 0) return z;
        const tables = {
            '0.10': [6.314, 2.920, 2.353, 2.132, 2.015, 1.943, 1.895, 1.860, 1.833, 1.812],
            '0.05': [12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228],
            '0.01': [63.657, 9.925, 5.841, 4.604, 4.032, 3.707, 3.499, 3.355, 3.250, 3.169]
        };
        const key = Math.abs(alpha - 0.01) < 1e-6 ? '0.01' : (Math.abs(alpha - 0.10) < 1e-6 ? '0.10' : '0.05');
        if (df <= 10) return tables[key][df - 1];
        // Cornish-Fisher expansion (accurate ~0.001 for df >= 11)
        const z2 = z * z, z3 = z2 * z, z5 = z3 * z2, z7 = z5 * z2;
        return z + (z3 + z) / (4 * df)
            + (5 * z5 + 16 * z3 + 3 * z) / (96 * df * df)
            + (3 * z7 + 19 * z5 + 17 * z3 - 15 * z) / (384 * df * df * df);
    }

    // Lanczos approximation for ln(Gamma(z))
    function logGamma(z) {
        const p = [
            0.99999999999980993,
            676.5203681218851,
            -1259.1392167224028,
            771.32342877765313,
            -176.61502916214059,
            12.507343278686905,
            -0.13857109526572012,
            9.9843695780195716e-6,
            1.5056327351493116e-7
        ];
        if (z < 0.5) {
            return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
        }
        z -= 1;
        let x = p[0];
        for (let i = 1; i < p.length; i++) {
            x += p[i] / (z + i);
        }
        const t = z + 7.5;
        return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
    }

    // Upper regularized incomplete gamma Q(a, x) for chi-square survival p-value
    function gammaQ(a, x) {
        if (x <= 0) return 1;
        if (x < a + 1) {
            let ap = a;
            let sum = 1 / a;
            let del = sum;
            for (let n = 1; n <= 200; n++) {
                ap += 1;
                del *= x / ap;
                sum += del;
                if (Math.abs(del) < Math.abs(sum) * 1e-12) break;
            }
            const p = sum * Math.exp(-x + a * Math.log(x) - logGamma(a));
            return Math.max(0, Math.min(1, 1 - p));
        }
        const FPMIN = 1e-300;
        let b = x + 1 - a;
        let c = 1 / FPMIN;
        let d = 1 / (Math.abs(b) < FPMIN ? FPMIN : b);
        let h = d;
        for (let i = 1; i <= 200; i++) {
            const an = -i * (i - a);
            b += 2;
            d = an * d + b;
            if (Math.abs(d) < FPMIN) d = FPMIN;
            c = b + an / c;
            if (Math.abs(c) < FPMIN) c = FPMIN;
            d = 1 / d;
            const del = d * c;
            h *= del;
            if (Math.abs(del - 1) < 1e-12) break;
        }
        const q = Math.exp(-x + a * Math.log(x) - logGamma(a)) * h;
        return Math.max(0, Math.min(1, q));
    }

    function chiSquarePValue(chi2, df) {
        if (df <= 0 || !Number.isFinite(chi2) || chi2 < 0) return null;
        return gammaQ(df / 2, chi2 / 2);
    }

    // Standard Normal CDF (Abramowitz & Stegun 7.1.26)
    function normalCDF(z) {
        const sign = z < 0 ? -1 : 1;
        const x = Math.abs(z) / Math.SQRT2;
        const t = 1 / (1 + 0.3275911 * x);
        const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
        return 0.5 * (1 + sign * y);
    }

    function wilsonCI(k, n, alpha) {
        if (n <= 0) return null;
        const z = zForAlpha(alpha);
        const p = k / n;
        const denom = 1 + (z * z) / n;
        const center = (p + (z * z) / (2 * n)) / denom;
        const half = (z * Math.sqrt((p * (1 - p) + (z * z) / (4 * n)) / n)) / denom;
        return { low: Math.max(0, center - half), high: Math.min(1, center + half) };
    }

    function exactBinomialTwoSidedP(k, n, p0) {
        if (n <= 0) return null;
        if (p0 <= 0) return k === 0 ? 1 : 0;
        if (p0 >= 1) return k === n ? 1 : 0;
        if (n > 2000) {
            const mu = n * p0;
            const se = Math.sqrt(n * p0 * (1 - p0));
            if (se <= 0) return 1;
            const z = Math.max(0, Math.abs(k - mu) - 0.5) / se;
            return Math.min(1, 2 * (1 - normalCDF(z)));
        }
        const logN = logGamma(n + 1);
        const logP0 = Math.log(p0);
        const logQ0 = Math.log(1 - p0);
        const logProb = (i) => logN - logGamma(i + 1) - logGamma(n - i + 1) + i * logP0 + (n - i) * logQ0;
        const logPObs = logProb(k);
        let pSum = 0;
        for (let i = 0; i <= n; i++) {
            const lp = logProb(i);
            if (lp <= logPObs + 1e-12) pSum += Math.exp(lp);
        }
        return Math.max(0, Math.min(1, pSum));
    }

    // Exact Poisson-Binomial DP for Queue Fairness (sum of Bernoulli(1/k_d))
    function exactPoissonBinomial(probs, kObs) {
        const n = probs.length;
        if (n === 0) return { pValue: null, expected: 0, variance: 0 };
        const dp = new Float64Array(n + 1);
        dp[0] = 1;
        let expected = 0;
        let variance = 0;
        for (let i = 0; i < n; i++) {
            const p = probs[i];
            expected += p;
            variance += p * (1 - p);
            for (let j = i + 1; j >= 1; j--) {
                dp[j] = dp[j] * (1 - p) + dp[j - 1] * p;
            }
            dp[0] *= (1 - p);
        }
        const safeK = Math.max(0, Math.min(n, kObs));
        const pObs = dp[safeK];
        let pTwoSided = 0;
        for (let j = 0; j <= n; j++) {
            if (dp[j] <= pObs * (1 + 1e-9) + 1e-15) pTwoSided += dp[j];
        }
        return {
            pValue: Math.max(0, Math.min(1, pTwoSided)),
            expected,
            variance
        };
    }

    // Benjamini-Hochberg FDR adjustment
    function benjaminiHochberg(pVals) {
        const m = pVals.length;
        if (m === 0) return [];
        const indexed = pVals.map((p, idx) => ({ p: Number.isFinite(p) ? p : 1, idx }))
            .sort((a, b) => a.p - b.p);
        const qArr = Array(m).fill(1);
        let minSoFar = 1;
        for (let i = m - 1; i >= 0; i--) {
            const rank = i + 1;
            const rawQ = (indexed[i].p * m) / rank;
            minSoFar = Math.min(minSoFar, rawQ);
            qArr[indexed[i].idx] = Math.max(0, Math.min(1, minSoFar));
        }
        return qArr;
    }

    // Seeded Mulberry32 PRNG for deterministic Bootstrap CI
    function createSeededRng(seed) {
        let s = seed >>> 0;
        return () => {
            s += 0x6D2B79F5;
            let t = Math.imul(s ^ (s >>> 15), 1 | s);
            t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function bootstrapQuantileCI(values, q, alpha, iters = 500) {
        const n = values.length;
        if (n < 2) return null;
        const first = values[0];
        if (values.every(v => v === first)) return { low: first, high: first, constant: true };
        const seed = Math.round(values.reduce((s, v, i) => s + (v + 1) * (i + 17), n * 97 + iters));
        const rng = createSeededRng(seed);
        const samples = [];
        for (let b = 0; b < iters; b++) {
            const draw = [];
            for (let i = 0; i < n; i++) {
                draw.push(values[Math.floor(rng() * n)]);
            }
            draw.sort((a, b) => a - b);
            samples.push(getPercentile(draw, q));
        }
        samples.sort((a, b) => a - b);
        return {
            low: getPercentile(samples, alpha / 2),
            high: getPercentile(samples, 1 - alpha / 2),
            constant: false
        };
    }

    function effectLabelCohenW(w) {
        if (w === null || !Number.isFinite(w)) return '-';
        if (w < 0.1) return 'เล็กมาก (แทบไม่ต่าง)';
        if (w < 0.3) return 'เล็ก';
        if (w < 0.5) return 'ปานกลาง';
        return 'ใหญ่';
    }

    function chiSquareGoF(observed, expected) {
        const bins = [];
        for (let i = 0; i < observed.length; i++) {
            if (expected[i] > 0) bins.push({ o: observed[i], e: expected[i] });
        }
        const totalN = bins.reduce((s, b) => s + b.o, 0);
        if (bins.length < 2 || totalN === 0) {
            return { testable: false, reason: bins.length === 0 ? 'ไม่มีข้อมูลวันทำการที่สังเกต' : (bins.length < 2 ? 'มีกลุ่มข้อมูลที่เปิดทำการเพียง 1 กลุ่ม' : 'ไม่มีรายการลาที่อนุมัติแล้ว'), bins: bins.length, totalN };
        }
        const chi2 = bins.reduce((s, b) => s + Math.pow(b.o - b.e, 2) / b.e, 0);
        const df = bins.length - 1;
        const pValue = chiSquarePValue(chi2, df);
        const cohenW = Math.sqrt(chi2 / totalN);
        const minExpected = Math.min(...bins.map(b => b.e));
        const pctAtLeast5 = (bins.filter(b => b.e >= 5).length / bins.length) * 100;
        const cochranOk = minExpected >= 1 && pctAtLeast5 >= 80;
        return {
            testable: true,
            chi2,
            df,
            pValue,
            cohenW,
            effectLabel: effectLabelCohenW(cohenW),
            bins: bins.length,
            totalN,
            minExpected,
            pctAtLeast5,
            cochranOk
        };
    }

    // ==================== DOMAIN HELPERS ====================
    function calcGeneralBalanceAsOf(user, asOfStr) {
        const tObj = (db.leaveTypes || []).find(t => t.id === 't_general') || { defaultQuota: 30 };
        const base = (user.quotas && user.quotas.t_general !== undefined && user.quotas.t_general !== '')
            ? safeNum(user.quotas.t_general)
            : safeNum(tObj.defaultQuota);

        let trIn = 0;
        let trOut = 0;
        (db.transfers || []).forEach(tr => {
            if (tr.typeId !== 't_general') return;
            const eff = tr.effectiveDate || tr.date || '';
            if (eff && eff > asOfStr) return;
            if (tr.toId === user.id) trIn += safeNum(tr.amount);
            if (tr.fromId === user.id) trOut += safeNum(tr.amount);
        });

        const used = (db.leaves || []).reduce((sum, l) => {
            if (l.userId === user.id && l.typeId === 't_general' && l.status === 'approved' && l.date <= asOfStr) {
                return sum + safeNum(l.amount);
            }
            return sum;
        }, 0);

        return base + trIn - trOut - used;
    }

    function isBridgeInfo(dateStr, holidayMap) {
        const d = parseYMD(dateStr);
        if (!d) return 'mid';
        const dow = d.getDay();
        const prevStr = addDaysStr(dateStr, -1);
        const nextStr = addDaysStr(dateStr, 1);
        if (holidayMap.has(prevStr) || holidayMap.has(nextStr)) return 'holiday';
        const prevD = parseYMD(prevStr);
        const nextD = parseYMD(nextStr);
        if (dow === 1 || dow === 6 || (prevD && prevD.getDay() === 0) || (nextD && nextD.getDay() === 0)) {
            return 'weekend';
        }
        return 'mid';
    }

    // ==================== GLOSSARY DATA ====================
    const GLOSSARY_ITEMS = [
        {
            cat: 'พื้นฐานการทดสอบ',
            term: 'สมมติฐานว่าง (H₀) และสมมติฐานทางเลือก (H₁)',
            en: 'Null & Alternative Hypothesis',
            def: 'H₀ คือข้อสมมติตั้งต้นว่า "ไม่มีความแตกต่าง/ไม่มีความลำเอียง" (เช่น วันลาเท่ากันทุกเดือน หรือทุกคนได้คิวที่ 1 เท่ากัน) ส่วน H₁ คือข้อสมมติว่ามีรูปแบบหรือความแตกต่างจริง หากหลักฐานข้อมูลขัดกับ H₀ มากพอจึงจะ "ปฏิเสธ H₀"',
            formula: 'เปรียบเทียบค่า p-value กับระดับนัยสำคัญ α'
        },
        {
            cat: 'พื้นฐานการทดสอบ',
            term: 'ระดับนัยสำคัญ (α) และค่า p-value',
            en: 'Significance Level & p-value',
            def: 'p-value คือความน่าจะเป็นที่จะเห็นข้อมูลสุดโต่งเท่านี้หรือมากกว่า หาก H₀ เป็นจริง ส่วน α (เช่น 0.05) คือเกณฑ์ความเสี่ยงสูงสุดที่ยอมให้เกิดผลลวง (Type I Error) หาก p < α แปลว่ามีนัยสำคัญทางสถิติ — ข้อควรระวัง: p-value ไม่ได้บอกขนาดความสำคัญทางหน้างาน จึงต้องดูคู่กับ Effect Size เสมอ',
            formula: 'p < α ⇒ ปฏิเสธ H₀ | α = 0.05 ⇒ ยอมรับความเสี่ยงผลลวง 5%'
        },
        {
            cat: 'พื้นฐานการทดสอบ',
            term: 'ความคลาดเคลื่อนประเภทที่ 1 และ 2',
            en: 'Type I (α) & Type II (β) Error',
            def: 'Type I Error (False Positive) คือด่วนสรุปว่ามีความแตกต่าง/ลำเอียง ทั้งที่จริงเป็นเพียงความบังเอิญ ส่วน Type II Error (False Negative) คือไม่พบความแตกต่าง ทั้งที่จริงมีอยู่แต่จำนวนข้อมูล (n) น้อยเกินไป',
            formula: 'ลด Type I: ตั้ง α ต่ำลง (0.01) | ลด Type II: เก็บข้อมูลเพิ่ม'
        },
        {
            cat: 'พื้นฐานการทดสอบ',
            term: 'การปรับแก้การทดสอบซ้ำหลายกลุ่ม (BH FDR q-value)',
            en: 'Benjamini-Hochberg False Discovery Rate',
            def: 'เมื่อเราทดสอบความเท่าเทียมคิวของพนักงานพร้อมกันหลายคน (เช่น 16 คน) โอกาสที่บางคนจะมี p < 0.05 โดยบังเอิญจะสูงขึ้น ค่า q-value แบบ BH ช่วยควบคุมสัดส่วนผลบวกลวงในกลุ่มรายการที่ถูกแจ้งเตือน',
            formula: 'q(i) = min_j≥i { min(1, p(j) × m / j) } เมื่อ m = จำนวนผู้ถูกทดสอบ'
        },
        {
            cat: 'พื้นฐานการทดสอบ',
            term: 'ช่วงความเชื่อมั่น (Confidence Interval: CI)',
            en: 't-CI / Wilson Score CI / Bootstrap CI',
            def: 'ช่วงค่าที่ระบุความไม่แน่นอนของค่าประมาณสถิติ หากระดับนัยสำคัญ α = 0.05 จะใช้ช่วงความเชื่อมั่น 95% ยิ่งช่วง CI กว้างแสดงว่าข้อมูลยังน้อยหรือกระจายสูง (ระบบใช้ t-CI สำหรับค่าเฉลี่ย, Wilson CI สำหรับสัดส่วน และ Deterministic Bootstrap 500 รอบสำหรับ P80)',
            formula: 'Mean CI: x̄ ± t(α/2, n−1) × (SD / √n)'
        },
        {
            cat: 'การกระจาย & โควต้า',
            term: 'มัธยฐาน (Median), IQR และเปอร์เซ็นไทล์ที่ 80 (P80)',
            en: 'Median, Interquartile Range & 80th Percentile',
            def: 'Median คือค่าตรงกลาง (P50) ไม่ไวต่อคนลาหนักหรือน้อยสุดขั้ว IQR (Q3 − Q1) วัดการกระจายตัวของคนกลุ่มกลาง 50% ส่วน P80 คือระดับที่ครอบคลุมพฤติกรรมการลาของพนักงาน 80% ในกลุ่ม จึงเหมาะสำหรับตั้งเพดานโควต้ามากกว่าค่าเฉลี่ย',
            formula: 'AQL แนะนำ = ปัดขึ้นเป็นทวีคูณของ 0.5 วัน (ขั้นต่ำ 10 วัน/ปี)'
        },
        {
            cat: 'การกระจาย & โควต้า',
            term: 'ความเบ้ (Skewness) และสัมประสิทธิ์การแปรผัน (CV)',
            en: 'Sample Skewness (G₁) & Coefficient of Variation',
            def: 'Skewness วัดว่าข้อมูลเอียงซ้ายหรือขวา หาก |G₁| > 1 แปลว่าเบ้สูงและควรใช้ Median/P80 แทน Mean ส่วน CV คือสัดส่วนการกระจายเทียบค่าเฉลี่ย (ยิ่ง CV สูงยิ่งต่างกันมากระหว่างแต่ละบุคคล)',
            formula: 'CV (%) = (SD / x̄) × 100'
        },
        {
            cat: 'การกระจาย & โควต้า',
            term: 'ค่าผิดปกติ (Outlier) ตามเกณฑ์ Tukey',
            en: 'Tukey Fences (1.5 × IQR)',
            def: 'ใช้ตรวจจับพนักงานที่ยอดวันลาต่อปีสูงหรือต่ำกว่ากลุ่มอย่างชัดเจน เพื่อไม่ให้คนส่วนน้อยดึงค่าเฉลี่ยและข้อเสนอโควต้าให้บิดเบือน โดยไม่ได้หมายถึงการกระทำผิด',
            formula: 'Upper Fence = Q₃ + 1.5 × IQR | Lower = max(0, Q₁ − 1.5 × IQR)'
        },
        {
            cat: 'ตัวสถิติทดสอบ',
            term: 'ไคสแควร์ความสอดคล้อง (χ² Goodness-of-Fit) & Cohen\'s w',
            en: 'Chi-Square GoF & Effect Size w',
            def: 'ทดสอบว่าจำนวนรายการลาที่เกิดขึ้นจริง (O) กระจายตัวต่างจากค่าคาดหมายตามวันเปิดทำการจริง (E) หรือไม่ พร้อมใช้เกณฑ์ Cochran\'s Rule เช็กว่าข้อมูลเพียงพอหรือไม่ (ช่องที่มี E ≥ 5 ต้อง ≥ 80% และไม่มีช่อง < 1) และใช้ Cohen\'s w วัดขนาดความแรง (0.1 เล็ก, 0.3 กลาง, 0.5 ใหญ่)',
            formula: 'χ² = Σ (Oᵢ − Eᵢ)² / Eᵢ  |  df = K − 1  |  w = √(χ² / N)'
        },
        {
            cat: 'ตัวสถิติทดสอบ',
            term: 'การทดสอบทวินาม (Exact Binomial) & Rate Ratio (RR)',
            en: 'Binomial Test & Relative Rate Ratio',
            def: 'เทียบสัดส่วนรายการลาที่อยู่ติดวันหยุดหรือสุดสัปดาห์กับสัดส่วนของวันประเภทนั้นในปฏิทินวันทำการจริง (p₀) ค่า RR บอกว่ามีความถี่เป็นกี่เท่าของอัตราฐาน เช่น RR = 1.50x หมายถึงลาติดวันหยุดบ่อยกว่าวันทั่วไป 1.5 เท่า',
            formula: 'RR = p̂ / p₀  (ช่วง CI คำนวณด้วย Wilson Score)'
        },
        {
            cat: 'ตัวสถิติทดสอบ',
            term: 'Exact Poisson-Binomial Test (ความเท่าเทียมคิว)',
            en: 'Poisson-Binomial Distribution',
            def: 'ใช้คำนวณโอกาสที่จะได้ "คิวที่ 1" จำนวนเท่าที่พบจริง เมื่อแต่ละวันมีจำนวนคู่แข่ง (k_d) ไม่เท่ากัน จึงแม่นยำกว่าการประมาณด้วย Binomial หรือ Normal แม้จำนวนเหตุการณ์ยังน้อย',
            formula: 'E[X] = Σ (1 / k_d)  |  Var[X] = Σ (1 / k_d)(1 − 1 / k_d)'
        },
        {
            cat: 'ตัวชี้วัดหน้างาน & ข้อจำกัด',
            term: 'หนี้วันบวกสะสม (D Liability) & Burn-Rate',
            en: 'Accrued Liability & 90-Day Burn Ratio',
            def: 'D Liability คือผลรวมวันบวกสะสมคงเหลือสุทธิของกลุ่ม ส่วน Burn-Rate เทียบจำนวนวันที่ถูกใช้ไปกับจำนวนวันที่ถูกเติมเข้ามาในช่วง 90 วันล่าสุด หากอัตราการใช้น้อยกว่า 100% ยอดหนี้สะสมรวมจะค่อยๆ พอกพูน',
            formula: 'Burn Ratio (%) = (D ที่ใช้ใน 90 วัน ÷ D ที่เติมใน 90 วัน) × 100'
        },
        {
            cat: 'ตัวชี้วัดหน้างาน & ข้อจำกัด',
            term: 'ข้อจำกัด & การแปลผลเชิงจริยธรรม',
            en: 'Scope, Assumptions & Non-Causal Warning',
            def: '1) การพบความสัมพันธ์ทางสถิติ ≠ ความสัมพันธ์เชิงเหตุและผล 2) หากฐานข้อมูลยังไม่ครบ 12 เดือน ตัวเลขเฉลี่ยต่อปีและฤดูกาลรายเดือนเป็นเพียงค่าประมาณเบื้องต้น (Annualization Risk) 3) ป้าย "ควรชวนวางแผนพัก" และ "คิวที่ 1 สูง" ใช้ประกอบการดูแลสุขภาวะและกระจายสิทธิ์ ไม่ควรนำไปตัดสินลงโทษบุคคล',
            formula: 'หน่วยวิเคราะห์ χ² และ Binomial = จำนวนรายการลา (Events) เพื่อรักษาสมมติฐานความเป็นอิสระ'
        }
    ];

    // ==================== MAIN MODULE ====================
    const LMS_ANALYTICS = {
        activeTab: 'overview',
        glossaryQuery: '',
        lastReport: null,

        mount() {
            const root = document.getElementById('analyticsModuleRoot');
            if (!root) return;
            if (!document.getElementById('lmsAnalyticsShell')) {
                root.innerHTML = this._buildShellHtml();
            }
            this.run();
        },

        _buildShellHtml() {
            return `
                <div id="lmsAnalyticsShell" class="space-y-5">
                    <!-- Header -->
                    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                            <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <span class="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">📊</span>
                                วิเคราะห์อัตรากำลัง & สถิติการลาขั้นสูง (v2.1 Statistical Edition)
                            </h3>
                            <p class="text-xs text-slate-500 mt-0.5">0 Cloud Reads • เพิ่มการทดสอบสมมติฐาน (H₀/H₁), p-value, BH FDR, Effect Size, CI, ดัชนีความน่าเชื่อถือ และคำจำกัดความครบถ้วน</p>
                        </div>
                        <button type="button" onclick="LMS_ANALYTICS.exportCsv()" class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm whitespace-nowrap shrink-0">
                            📥 Export สรุป + สถิติ (.csv)
                        </button>
                    </div>

                    <!-- Filter Bar -->
                    <div class="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
                        <div>
                            <label class="block text-xs font-bold text-indigo-900 mb-1">กลุ่มตำแหน่งงาน</label>
                            <select id="analyticsJobFilter" onchange="LMS_ANALYTICS.run()" class="w-full p-2.5 border border-indigo-300 rounded-xl bg-white text-xs md:text-sm font-semibold outline-none focus:border-indigo-500">
                                <option value="ALL">ทุกตำแหน่งงาน</option>
                                <option value="นักรังสีการแพทย์">นักรังสีการแพทย์</option>
                                <option value="ผู้ช่วย/ธุรการ">ผู้ช่วย/ธุรการ</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-indigo-900 mb-1">ช่วงข้อมูลย้อนหลัง</label>
                            <select id="analyticsRangeFilter" onchange="LMS_ANALYTICS.run()" class="w-full p-2.5 border border-indigo-300 rounded-xl bg-white text-xs md:text-sm font-semibold outline-none focus:border-indigo-500">
                                <option value="1">1 ปีล่าสุด</option>
                                <option value="2">2 ปีล่าสุด</option>
                                <option value="3" selected>3 ปีล่าสุด (ทั้งหมด)</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-indigo-900 mb-1">ระดับนัยสำคัญ (α)</label>
                            <select id="analyticsAlphaSelect" onchange="LMS_ANALYTICS.run()" class="w-full p-2.5 border border-indigo-300 rounded-xl bg-white text-xs md:text-sm font-semibold outline-none focus:border-indigo-500">
                                <option value="0.05" selected>α = 0.05 (CI 95%)</option>
                                <option value="0.01">α = 0.01 (CI 99%)</option>
                                <option value="0.10">α = 0.10 (CI 90%)</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-indigo-900 mb-1">พยากรณ์ล่วงหน้า</label>
                            <select id="analyticsForecastDays" onchange="LMS_ANALYTICS.run()" class="w-full p-2.5 border border-indigo-300 rounded-xl bg-white text-xs md:text-sm font-semibold outline-none focus:border-indigo-500">
                                <option value="30" selected>30 วันข้างหน้า</option>
                                <option value="60">60 วันข้างหน้า</option>
                            </select>
                        </div>
                        <div class="grid grid-cols-2 gap-2">
                            <div>
                                <label class="block text-xs font-bold text-indigo-900 mb-1">เกณฑ์ชน</label>
                                <input type="number" id="analyticsClashThreshold" value="2" min="1" max="15" onchange="LMS_ANALYTICS.run()" class="w-full p-2.5 border border-indigo-300 rounded-xl bg-white text-xs md:text-sm font-bold text-center outline-none focus:border-indigo-500">
                            </div>
                            <div>
                                <label class="block text-xs font-bold text-indigo-900 mb-1">ไม่ลาเกิน</label>
                                <select id="analyticsBurnoutDays" onchange="LMS_ANALYTICS.run()" class="w-full p-2.5 border border-indigo-300 rounded-xl bg-white text-xs md:text-sm font-bold outline-none focus:border-indigo-500">
                                    <option value="60">60 ว.</option>
                                    <option value="90" selected>90 ว.</option>
                                    <option value="120">120 ว.</option>
                                </select>
                            </div>
                        </div>
                        <button type="button" onclick="LMS_ANALYTICS.run()" class="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition shadow text-xs md:text-sm">
                            ประมวลผลข้อมูล
                        </button>
                    </div>

                    <!-- Data Reliability Banner -->
                    <div id="analyticsReliabilityBanner"></div>

                    <!-- KPI Quick Strip -->
                    <div id="analyticsKpiStrip" class="grid grid-cols-2 lg:grid-cols-4 gap-3"></div>

                    <!-- Sub-tabs -->
                    <div class="flex gap-1.5 overflow-x-auto pb-1 border-b border-slate-200">
                        <button type="button" id="anTabBtn-overview" onclick="LMS_ANALYTICS.switchSubTab('overview')" class="compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition bg-slate-800 text-white">📈 ภาพรวม & โควต้า</button>
                        <button type="button" id="anTabBtn-tests" onclick="LMS_ANALYTICS.switchSubTab('tests')" class="compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition bg-slate-100 text-slate-600 hover:bg-slate-200">🧪 ทดสอบสมมติฐาน & สถิติ</button>
                        <button type="button" id="anTabBtn-forward" onclick="LMS_ANALYTICS.switchSubTab('forward')" class="compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition bg-slate-100 text-slate-600 hover:bg-slate-200">🗓️ ความเสี่ยงล่วงหน้า (Heatmap)</button>
                        <button type="button" id="anTabBtn-expiry" onclick="LMS_ANALYTICS.switchSubTab('expiry')" class="compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition bg-slate-100 text-slate-600 hover:bg-slate-200">🌴 พักร้อนใกล้หมด & การพักผ่อน</button>
                        <button type="button" id="anTabBtn-fairness" onclick="LMS_ANALYTICS.switchSubTab('fairness')" class="compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition bg-slate-100 text-slate-600 hover:bg-slate-200">⚖️ พฤติกรรม & ความเท่าเทียมคิว</button>
                        <button type="button" id="anTabBtn-glossary" onclick="LMS_ANALYTICS.switchSubTab('glossary')" class="compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition bg-slate-100 text-slate-600 hover:bg-slate-200">📖 คำจำกัดความ & สูตร</button>
                    </div>

                    <!-- Panels -->
                    <div id="anPanel-overview" class="space-y-4"></div>
                    <div id="anPanel-tests" class="hidden space-y-4"></div>
                    <div id="anPanel-forward" class="hidden space-y-4"></div>
                    <div id="anPanel-expiry" class="hidden space-y-4"></div>
                    <div id="anPanel-fairness" class="hidden space-y-4"></div>
                    <div id="anPanel-glossary" class="hidden space-y-4"></div>
                </div>
            `;
        },

        switchSubTab(tab) {
            this.activeTab = tab;
            ['overview', 'tests', 'forward', 'expiry', 'fairness', 'glossary'].forEach(key => {
                const panel = document.getElementById(`anPanel-${key}`);
                const btn = document.getElementById(`anTabBtn-${key}`);
                const isActive = key === tab;
                if (panel) panel.classList.toggle('hidden', !isActive);
                if (btn) {
                    btn.className = isActive
                        ? 'compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition bg-slate-800 text-white'
                        : 'compact-btn px-3.5 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap transition bg-slate-100 text-slate-600 hover:bg-slate-200';
                }
            });
        },

        filterGlossary(q) {
            this.glossaryQuery = String(q || '').trim().toLowerCase();
            this._renderGlossary();
        },

        compute() {
            const jobFilter = document.getElementById('analyticsJobFilter')?.value || 'ALL';
            const yearsBack = Number(document.getElementById('analyticsRangeFilter')?.value) || 3;
            const alpha = Number(document.getElementById('analyticsAlphaSelect')?.value) || 0.05;
            const ciPct = Math.round((1 - alpha) * 100);
            const forecastDays = Number(document.getElementById('analyticsForecastDays')?.value) || 30;
            const clashThreshold = Math.max(1, Number(document.getElementById('analyticsClashThreshold')?.value) || 2);
            const burnoutThreshold = Math.max(30, Number(document.getElementById('analyticsBurnoutDays')?.value) || 90);

            const todayObj = getSystemDateObj();
            const todayStr = getLocalDateStr(todayObj);
            const cutoffObj = new Date(todayObj.getFullYear() - yearsBack, todayObj.getMonth(), todayObj.getDate());
            const cutoffStr = getLocalDateStr(cutoffObj);
            const prev90Str = addDaysStr(todayStr, -90);

            const targetUsers = (db.users || []).filter(u =>
                u.role !== 'admin' && isUserActivated(u) && (jobFilter === 'ALL' || u.jobTitle === jobFilter)
            ).sort((a, b) => (a.jobTitle || '').localeCompare(b.jobTitle || '', 'th') || (a.name || '').localeCompare(b.name || '', 'th'));

            const targetIds = new Set(targetUsers.map(u => u.id));
            const userMap = new Map((db.users || []).map(u => [u.id, u]));
            const holidayMap = new Map((db.holidays || []).map(h => [h.date, h.name]));
            const allLeaves = db.leaves || [];

            const approvedLeaves = allLeaves.filter(l =>
                l.status === 'approved' && targetIds.has(l.userId) && l.date >= cutoffStr && l.date <= todayStr
            );

            // Detect likely test accounts & zero-leave accounts
            const testAccounts = targetUsers.filter(u => /^test/i.test(String(u.name || '').trim()) || /^test/i.test(String(u.username || '').trim()));

            // Observation window (actual active period)
            const sortedDates = approvedLeaves.map(l => l.date).sort();
            const obsStartStr = sortedDates.length > 0 ? sortedDates[0] : todayStr;
            const spanDays = sortedDates.length > 0 ? Math.max(1, diffDays(obsStartStr, todayStr) + 1) : 0;
            const effectiveYears = sortedDates.length > 0 ? Math.min(yearsBack, Math.max(1, spanDays / 365)) : 1;

            // Exposure calculation (operating Mon-Sat excluding holidays within [obsStartStr, todayStr])
            const monthOperating = Array(12).fill(0);
            const weekdayOperating = Array(7).fill(0);
            let operatingTotal = 0;
            let holidayBridgeOperating = 0;
            let weekendEdgeOperating = 0;
            let midWeekOperating = 0;

            if (sortedDates.length > 0) {
                const startObj = parseYMD(obsStartStr);
                const endObj = parseYMD(todayStr);
                let guard = 0;
                for (let cur = new Date(startObj.getTime()); cur <= endObj && guard < 4000; cur.setDate(cur.getDate() + 1), guard++) {
                    const ds = getLocalDateStr(cur);
                    const dow = cur.getDay();
                    if (dow === 0 || holidayMap.has(ds)) continue;
                    operatingTotal++;
                    monthOperating[cur.getMonth()]++;
                    weekdayOperating[dow]++;
                    const br = isBridgeInfo(ds, holidayMap);
                    if (br === 'holiday') holidayBridgeOperating++;
                    else if (br === 'weekend') weekendEdgeOperating++;
                    else midWeekOperating++;
                }
            }

            // 1. Historical & Quota Descriptive + Inferential Uncertainty
            const perUserAnnual = targetUsers.map(u => {
                const total = approvedLeaves.filter(l => l.userId === u.id).reduce((s, l) => s + safeNum(l.amount), 0);
                return total / effectiveYears;
            }).sort((a, b) => a - b);

            const nUsers = perUserAnnual.length;
            const meanAnnual = calcMean(perUserAnnual);
            const sdAnnual = calcSD(perUserAnnual, meanAnnual);
            const medianAnnual = getPercentile(perUserAnnual, 0.5);
            const q1Annual = getPercentile(perUserAnnual, 0.25);
            const q3Annual = getPercentile(perUserAnnual, 0.75);
            const iqrAnnual = q3Annual - q1Annual;
            const p80Annual = getPercentile(perUserAnnual, 0.8);
            const skewnessAnnual = calcSkewness(perUserAnnual, meanAnnual, sdAnnual);
            const cvAnnualPct = meanAnnual > 0 ? (sdAnnual / meanAnnual) * 100 : null;
            const seAnnual = nUsers > 1 ? sdAnnual / Math.sqrt(nUsers) : 0;
            const tCrit = tCritical(nUsers - 1, alpha);
            const meanCI = nUsers > 1 ? { low: Math.max(0, meanAnnual - tCrit * seAnnual), high: meanAnnual + tCrit * seAnnual, tCrit } : null;
            const p80CI = bootstrapQuantileCI(perUserAnnual, 0.8, alpha, 500);
            const upperFence = q3Annual + 1.5 * iqrAnnual;
            const lowerFence = Math.max(0, q1Annual - 1.5 * iqrAnnual);
            const outlierUsers = targetUsers
                .map(u => {
                    const tot = approvedLeaves.filter(l => l.userId === u.id).reduce((s, l) => s + safeNum(l.amount), 0);
                    return { name: u.name, val: round1(tot / effectiveYears) };
                })
                .filter(x => iqrAnnual > 0 && (x.val > upperFence || x.val < lowerFence));

            const recYearlyQuota = Math.max(10, Math.ceil(p80Annual * 2) / 2);

            // Totals (both days and independent event counts)
            const monthlyTotals = Array(12).fill(0);
            const monthlyEvents = Array(12).fill(0);
            const weekdayTotals = Array(7).fill(0);
            const weekdayEvents = Array(7).fill(0);
            const onDayWeekdayEvents = Array(7).fill(0);
            let onDayEvents = 0;
            let offDayEvents = 0;
            let holidayBridgeDays = 0, weekendEdgeDays = 0, midWeekDays = 0;
            let holidayBridgeEvents = 0, weekendEdgeEvents = 0, midWeekEvents = 0;

            approvedLeaves.forEach(l => {
                const d = parseYMD(l.date);
                if (!d) return;
                const amt = safeNum(l.amount);
                const mIdx = d.getMonth();
                const dow = d.getDay();
                monthlyTotals[mIdx] += amt;
                monthlyEvents[mIdx] += 1;
                weekdayTotals[dow] += amt;
                weekdayEvents[dow] += 1;

                const isOff = dow === 0 || holidayMap.has(l.date);
                const br = isBridgeInfo(l.date, holidayMap);
                if (br === 'holiday') { holidayBridgeDays += amt; }
                else if (br === 'weekend') { weekendEdgeDays += amt; }
                else { midWeekDays += amt; }

                if (isOff) {
                    offDayEvents++;
                } else {
                    onDayEvents++;
                    onDayWeekdayEvents[dow] += 1;
                    if (br === 'holiday') holidayBridgeEvents++;
                    else if (br === 'weekend') weekendEdgeEvents++;
                    else midWeekEvents++;
                }
            });

            const monthlyAvgPerYear = monthlyTotals.map(v => v / effectiveYears);
            const rankedMonths = monthlyAvgPerYear
                .map((val, idx) => ({ idx, name: MONTH_SHORT[idx], val }))
                .sort((a, b) => b.val - a.val);
            const peakMonths = rankedMonths.slice(0, 3).filter(m => m.val > 0);
            const peakMonthSet = new Set(peakMonths.map(m => m.idx));

            const avgPerUserPerMonth = p80Annual / 12;
            const recNormalMonth = Math.max(2, Math.ceil(avgPerUserPerMonth * 1.5 * 2) / 2);
            const recPeakMonth = Math.max(1.5, Math.ceil(avgPerUserPerMonth * 1.1 * 2) / 2);

            // Formal Test 1: Monthly Seasonality Chi-Square GoF (exposure-normalized across active months)
            const monthlyExpectedEvents = Array(12).fill(0);
            if (operatingTotal > 0 && onDayEvents > 0) {
                for (let m = 0; m < 12; m++) {
                    if (monthOperating[m] > 0) {
                        monthlyExpectedEvents[m] = onDayEvents * (monthOperating[m] / operatingTotal);
                    }
                }
            }
            const monthActiveObs = [];
            const monthActiveExp = [];
            for (let m = 0; m < 12; m++) {
                if (monthOperating[m] > 0) {
                    // Use non-off events matching operating exposure
                    monthActiveObs.push(approvedLeaves.filter(l => {
                        const d = parseYMD(l.date);
                        return d && d.getMonth() === m && d.getDay() !== 0 && !holidayMap.has(l.date);
                    }).length);
                    monthActiveExp.push(monthlyExpectedEvents[m]);
                }
            }
            const seasonalityTest = chiSquareGoF(monthActiveObs, monthActiveExp);
            seasonalityTest.activeMonthsCount = monthActiveObs.length;

            // Formal Test 2: Day-of-Week Effect Chi-Square GoF (Mon-Sat, exposure-normalized)
            const monSatOperatingSum = weekdayOperating.slice(1).reduce((s, v) => s + v, 0);
            const dowObs = onDayWeekdayEvents.slice(1); // Mon..Sat (ตัดใบลาชนวันหยุดให้ตรงกับ onDayEvents)
            const dowExp = weekdayOperating.slice(1).map(w => monSatOperatingSum > 0 ? onDayEvents * (w / monSatOperatingSum) : 0);
            const weekdayTest = chiSquareGoF(dowObs, dowExp);

            // Formal Test 3A & 3B: Holiday-Bridge & Long-Weekend Binomial Exact Tests
            const p0Holiday = operatingTotal > 0 ? holidayBridgeOperating / operatingTotal : 0;
            const holidayBridgeTest = {
                testable: onDayEvents > 0 && holidayBridgeOperating > 0 && holidayBridgeOperating < operatingTotal,
                k: holidayBridgeEvents,
                n: onDayEvents,
                pObs: onDayEvents > 0 ? holidayBridgeEvents / onDayEvents : 0,
                p0: p0Holiday,
                ci: onDayEvents > 0 ? wilsonCI(holidayBridgeEvents, onDayEvents, alpha) : null,
                rateRatio: (onDayEvents > 0 && p0Holiday > 0) ? (holidayBridgeEvents / onDayEvents) / p0Holiday : null,
                pValue: (onDayEvents > 0 && p0Holiday > 0 && p0Holiday < 1) ? exactBinomialTwoSidedP(holidayBridgeEvents, onDayEvents, p0Holiday) : null
            };

            const combinedBridgeOperating = holidayBridgeOperating + weekendEdgeOperating;
            const combinedBridgeEvents = holidayBridgeEvents + weekendEdgeEvents;
            const p0Combined = operatingTotal > 0 ? combinedBridgeOperating / operatingTotal : 0;
            const longWeekendTest = {
                testable: onDayEvents > 0 && combinedBridgeOperating > 0 && combinedBridgeOperating < operatingTotal,
                k: combinedBridgeEvents,
                n: onDayEvents,
                pObs: onDayEvents > 0 ? combinedBridgeEvents / onDayEvents : 0,
                p0: p0Combined,
                ci: onDayEvents > 0 ? wilsonCI(combinedBridgeEvents, onDayEvents, alpha) : null,
                rateRatio: (onDayEvents > 0 && p0Combined > 0) ? (combinedBridgeEvents / onDayEvents) / p0Combined : null,
                pValue: (onDayEvents > 0 && p0Combined > 0 && p0Combined < 1) ? exactBinomialTwoSidedP(combinedBridgeEvents, onDayEvents, p0Combined) : null
            };

            // 2. D Liability & 90-day Burn-Rate
            let currTotalD = 0;
            let prev90TotalD = 0;
            targetUsers.forEach(u => {
                currTotalD += calcGeneralBalanceAsOf(u, todayStr);
                prev90TotalD += calcGeneralBalanceAsOf(u, prev90Str);
            });
            const dUsedLast90 = allLeaves.reduce((s, l) => {
                if (targetIds.has(l.userId) && l.typeId === 't_general' && l.status === 'approved' && l.date > prev90Str && l.date <= todayStr) {
                    return s + safeNum(l.amount);
                }
                return s;
            }, 0);
            const dAddedLast90 = (db.transfers || []).reduce((s, tr) => {
                if (tr.typeId !== 't_general') return s;
                const eff = tr.effectiveDate || tr.date || '';
                if (!eff || eff <= prev90Str || eff > todayStr) return s;
                let delta = 0;
                if (targetIds.has(tr.toId)) delta += safeNum(tr.amount);
                if (targetIds.has(tr.fromId)) delta -= safeNum(tr.amount);
                return s + delta;
            }, 0);
            const estMonthlyBurn = dUsedLast90 / 3;
            const monthsToClear = (estMonthlyBurn > 0 && currTotalD > 0) ? round1(currTotalD / estMonthlyBurn) : null;

            const liability = {
                currTotalD: round1(currTotalD),
                prev90TotalD: round1(prev90TotalD),
                netChange90: round1(currTotalD - prev90TotalD),
                avgGeneralRemain: targetUsers.length ? round1(currTotalD / targetUsers.length) : 0,
                dAddedLast90: round1(dAddedLast90),
                dUsedLast90: round1(dUsedLast90),
                burnRatioPct: dAddedLast90 > 0 ? Math.round((dUsedLast90 / dAddedLast90) * 100) : null,
                monthsToClear
            };

            // 3. Annual (V) Expiry Risk
            const cycle = getAnnualCycle(todayStr);
            const daysUntilExpiry = Math.max(0, diffDays(todayStr, cycle.endStr));
            const monthsLeft = Math.max(0.5, daysUntilExpiry / 30);

            const expiryRows = targetUsers.map(u => {
                const limitV = getUserQuotaLimit(u.id, 't_annual', todayStr);
                const approvedV = getUserUsedLeave(u.id, 't_annual', ['approved'], todayStr);
                const pendingV = getUserUsedLeave(u.id, 't_annual', ['pending'], todayStr);
                const unbookedV = Math.max(0, round1(limitV - approvedV - pendingV));
                let risk = 'safe';
                if ((unbookedV >= 3 && daysUntilExpiry <= 90) || (unbookedV >= 5 && daysUntilExpiry <= 150)) {
                    risk = 'high';
                } else if (unbookedV > 0 && ((unbookedV >= 2 && daysUntilExpiry <= 120) || unbookedV >= 4)) {
                    risk = 'watch';
                }
                return {
                    userId: u.id, name: u.name, jobTitle: u.jobTitle || '-',
                    limitV: round1(limitV), approvedV: round1(approvedV), pendingV: round1(pendingV),
                    unbookedV, pacePerMonth: unbookedV > 0 ? round1(unbookedV / monthsLeft) : 0, risk
                };
            }).sort((a, b) => b.unbookedV - a.unbookedV || a.name.localeCompare(b.name, 'th'));

            const expirySummary = {
                cycleLabel: cycle.labelTH, endStr: cycle.endStr, daysUntilExpiry,
                totalUnbookedV: round1(expiryRows.reduce((s, r) => s + r.unbookedV, 0)),
                highCount: expiryRows.filter(r => r.risk === 'high').length,
                watchCount: expiryRows.filter(r => r.risk === 'watch').length
            };

            // 4. Forward Staffing Risk Heatmap
            const forwardDays = [];
            for (let i = 0; i < forecastDays; i++) {
                const dateStr = addDaysStr(todayStr, i);
                const dObj = parseYMD(dateStr);
                const dow = dObj.getDay();
                const holidayName = holidayMap.get(dateStr) || '';
                const dayLeaves = allLeaves.filter(l =>
                    l.date === dateStr && targetIds.has(l.userId) && (l.status === 'approved' || l.status === 'pending')
                );
                const approvedCount = dayLeaves.filter(l => l.status === 'approved').length;
                const pendingCount = dayLeaves.filter(l => l.status === 'pending').length;
                const totalCount = dayLeaves.length;
                const isOff = dow === 0 || Boolean(holidayName);
                const pct = targetUsers.length > 0 ? Math.round((totalCount / targetUsers.length) * 100) : 0;

                let level = 'ok';
                if (isOff && totalCount > 0) level = 'conflict';
                else if (isOff) level = 'off';
                else if (totalCount >= clashThreshold + 1) level = 'critical';
                else if (totalCount >= clashThreshold) level = 'warn';

                forwardDays.push({
                    dateStr, dayNum: dObj.getDate(), monthIdx: dObj.getMonth(), dow, holidayName,
                    isOff, totalCount, approvedCount, pendingCount, pct, level,
                    names: dayLeaves.map(l => `${l.userName || userMap.get(l.userId)?.name || '-'}${l.status === 'pending' ? ' (รอ)' : ''}`)
                });
            }
            const riskyDays = forwardDays.filter(d => d.level === 'warn' || d.level === 'critical' || d.level === 'conflict');

            // 5. Burnout / No-Leave Watch
            const burnoutRows = targetUsers.map(u => {
                const myPastApproved = allLeaves
                    .filter(l => l.userId === u.id && l.status === 'approved' && l.date <= todayStr)
                    .map(l => l.date).sort();
                const lastLeaveDate = myPastApproved.length ? myPastApproved[myPastApproved.length - 1] : null;
                const daysSince = lastLeaveDate ? diffDays(lastLeaveDate, todayStr) : null;
                const nextUpcoming = allLeaves
                    .filter(l => l.userId === u.id && l.date >= todayStr && (l.status === 'approved' || l.status === 'pending'))
                    .map(l => l.date).sort()[0] || null;
                return {
                    userId: u.id, name: u.name, jobTitle: u.jobTitle || '-',
                    lastLeaveDate, daysSince, nextUpcoming,
                    isFlagged: daysSince === null || daysSince >= burnoutThreshold
                };
            }).sort((a, b) => (b.daysSince === null ? 99999 : b.daysSince) - (a.daysSince === null ? 99999 : a.daysSince));

            // 6. Queue Fairness (Exact Poisson-Binomial + BH FDR)
            const queueGroups = {};
            allLeaves.forEach(l => {
                if (!targetIds.has(l.userId) || l.date < cutoffStr || l.date > todayStr) return;
                const u = userMap.get(l.userId);
                const key = `${l.date}__${u?.jobTitle || 'other'}`;
                if (!queueGroups[key]) queueGroups[key] = { date: l.date, list: [] };
                queueGroups[key].list.push(l);
            });

            const fairMap = {};
            targetUsers.forEach(u => {
                fairMap[u.id] = {
                    userId: u.id, name: u.name, jobTitle: u.jobTitle || '-',
                    contestedDays: 0, firstCount: 0, probs: [],
                    peakContested: 0, peakFirst: 0
                };
            });

            let totalContestedEvents = 0;
            Object.values(queueGroups).forEach(g => {
                if (g.list.length < 2) return;
                totalContestedEvents++;
                g.list.sort((a, b) => (toMillis(a.timestamp) - toMillis(b.timestamp)) || String(a.id).localeCompare(String(b.id)));
                const d = parseYMD(g.date);
                const isPeakDay = d && (peakMonthSet.has(d.getMonth()) || isBridgeInfo(g.date, holidayMap) !== 'mid');
                const pDay = 1 / g.list.length;

                g.list.forEach((item, idx) => {
                    const row = fairMap[item.userId];
                    if (!row) return;
                    row.contestedDays++;
                    row.probs.push(pDay);
                    if (isPeakDay) row.peakContested++;
                    if (idx === 0) {
                        row.firstCount++;
                        if (isPeakDay) row.peakFirst++;
                    }
                });
            });

            const fairnessRows = Object.values(fairMap)
                .filter(r => r.contestedDays > 0)
                .map(r => {
                    const pb = exactPoissonBinomial(r.probs, r.firstCount);
                    const expRounded = round1(pb.expected); // ปัดเศษก่อนลบ เพื่อให้ตารางตรงกับสายตา
                    const delta = round1(r.firstCount - expRounded);
                    const zScore = pb.variance > 0 ? (r.firstCount - pb.expected) / Math.sqrt(pb.variance) : 0;
                    const winRate = Math.round((r.firstCount / r.contestedDays) * 100);
                    return {
                        userId: r.userId, name: r.name, jobTitle: r.jobTitle,
                        contestedDays: r.contestedDays, firstCount: r.firstCount,
                        expectedFirst: expRounded, expectedRaw: pb.expected,
                        winRate, delta, zScore,
                        pExact: pb.pValue, qBH: 1,
                        peakContested: r.peakContested, peakFirst: r.peakFirst
                    };
                });

            const qVals = benjaminiHochberg(fairnessRows.map(r => r.pExact));
            fairnessRows.forEach((r, idx) => {
                r.qBH = qVals[idx];
                r.isSigRaw = r.pExact !== null && r.pExact < alpha;
                r.isSigFDR = r.qBH !== null && r.qBH < alpha;
            });
            fairnessRows.sort((a, b) => a.qBH - b.qBH || b.delta - a.delta || b.firstCount - a.firstCount);

            const minQ = fairnessRows.length ? Math.min(...fairnessRows.map(r => r.qBH)) : null;
            const sigFdrCount = fairnessRows.filter(r => r.isSigFDR).length;
            const sigRawCount = fairnessRows.filter(r => r.isSigRaw).length;

            // 7. Overall Data Reliability & Maturity Score (0-100)
            const relComponents = [
                {
                    label: 'ระยะเวลาข้อมูล (Span)',
                    val: `${spanDays} วัน (~${round1(spanDays / 30)} ด.)`,
                    pts: Math.round(Math.min(1, spanDays / 365) * 35),
                    max: 35,
                    note: spanDays >= 365 ? 'ครบ 1 รอบปีแล้ว' : 'ยังไม่ครบ 12 เดือน (การเทียบรายปีเป็นการประมาณการ)'
                },
                {
                    label: 'จำนวนรายการลา (N)',
                    val: `${approvedLeaves.length} รายการ`,
                    pts: Math.round(Math.min(1, approvedLeaves.length / 150) * 25),
                    max: 25,
                    note: approvedLeaves.length >= 150 ? 'เพียงพอต่อการทดสอบ χ²' : 'ควรสะสมเพิ่มเพื่อเพิ่มอำนาจการทดสอบ (Power)'
                },
                {
                    label: 'ขนาดกลุ่มพนักงาน (n)',
                    val: `${nUsers} คน`,
                    pts: Math.round(Math.min(1, nUsers / 15) * 15),
                    max: 15,
                    note: nUsers >= 15 ? 'เพียงพอระดับแผนก' : 'กลุ่มเล็ก ทำให้ CI กว้าง'
                },
                {
                    label: 'เหตุการณ์คิวชนกัน',
                    val: `${totalContestedEvents} เหตุการณ์`,
                    pts: Math.round(Math.min(1, totalContestedEvents / 25) * 15),
                    max: 15,
                    note: totalContestedEvents >= 25 ? 'เพียงพอสำหรับ Poisson-Binomial' : 'ยังน้อยสำหรับสรุปความเท่าเทียมระยะยาว'
                },
                {
                    label: 'ความสะอาดข้อมูล',
                    val: testAccounts.length === 0 ? 'ไม่พบบัญชี Test' : `พบ ${testAccounts.length} บัญชีคล้าย Test`,
                    pts: testAccounts.length === 0 ? 10 : 3,
                    max: 10,
                    note: testAccounts.length === 0 ? 'ไม่พบบัญชีทดสอบปะปน' : `ควรตรวจบัญชี: ${testAccounts.map(u => u.name).join(', ')}`
                }
            ];
            const reliabilityScore = relComponents.reduce((s, c) => s + c.pts, 0);
            const reliabilityGrade = reliabilityScore >= 80
                ? { code: 'HIGH', label: 'สูง (เชื่อถือได้ดี)', cls: 'bg-emerald-50 border-emerald-300 text-emerald-900', badgeCls: 'bg-emerald-600 text-white' }
                : (reliabilityScore >= 55
                    ? { code: 'MEDIUM', label: 'ปานกลาง (ใช้ประกอบการตัดสินใจ)', cls: 'bg-amber-50 border-amber-300 text-amber-950', badgeCls: 'bg-amber-500 text-white' }
                    : { code: 'LOW', label: 'ต่ำ (ข้อมูลยังน้อย / เชิงสำรวจ)', cls: 'bg-rose-50 border-rose-300 text-rose-950', badgeCls: 'bg-rose-600 text-white' });

            return {
                meta: {
                    jobFilter, yearsBack, alpha, ciPct, forecastDays, clashThreshold, burnoutThreshold,
                    todayStr, obsStartStr, spanDays, effectiveYears, operatingTotal,
                    userCount: nUsers, approvedCount: approvedLeaves.length, onDayEvents, offDayEvents,
                    testAccounts: testAccounts.map(u => u.name)
                },
                reliability: { score: reliabilityScore, grade: reliabilityGrade, components: relComponents },
                quota: {
                    meanAnnual, sdAnnual, medianAnnual, q1Annual, q3Annual, iqrAnnual,
                    p80Annual, skewnessAnnual, cvAnnualPct, meanCI, p80CI,
                    upperFence, lowerFence, outlierUsers,
                    recYearlyQuota, recNormalMonth, recPeakMonth,
                    peakMonths, monthlyAvgPerYear, weekdayTotals, weekdayEvents,
                    monthOperating, weekdayOperating
                },
                tests: {
                    seasonality: seasonalityTest,
                    weekday: weekdayTest,
                    holidayBridge: holidayBridgeTest,
                    longWeekend: longWeekendTest,
                    fairnessOmnibus: {
                        totalContestedEvents,
                        testedUsers: fairnessRows.length,
                        minQ, sigFdrCount, sigRawCount,
                        isSignificantFDR: minQ !== null && minQ < alpha
                    }
                },
                liability,
                expiry: { summary: expirySummary, rows: expiryRows },
                forward: { days: forwardDays, riskyDays },
                patterns: {
                    holidayBridgeDays: round1(holidayBridgeDays),
                    weekendEdgeDays: round1(weekendEdgeDays),
                    midWeekDays: round1(midWeekDays),
                    totalApprovedDays: round1(holidayBridgeDays + weekendEdgeDays + midWeekDays),
                    holidayBridgeEvents, weekendEdgeEvents, midWeekEvents,
                    holidayBridgeOperating, weekendEdgeOperating, midWeekOperating, operatingTotal
                },
                burnout: { rows: burnoutRows, flaggedCount: burnoutRows.filter(r => r.isFlagged).length },
                fairness: { totalContestedEvents, rows: fairnessRows, skewedCount: sigFdrCount }
            };
        },

        run() {
            if (!document.getElementById('lmsAnalyticsShell')) return;
            const data = this.compute();
            this.lastReport = data;

            this._renderReliabilityBanner(data);
            this._renderKpiStrip(data);
            this._renderOverview(data);
            this._renderTests(data);
            this._renderForward(data);
            this._renderExpiry(data);
            this._renderFairness(data);
            this._renderGlossary();
            this.switchSubTab(this.activeTab);
        },

        _renderReliabilityBanner(data) {
            const el = document.getElementById('analyticsReliabilityBanner');
            if (!el) return;
            const r = data.reliability;
            const periodTxt = data.meta.approvedCount > 0
                ? `${formatDateStr(data.meta.obsStartStr)} – ${formatDateStr(data.meta.todayStr)} (${data.meta.spanDays} วัน / วันทำการจริง ${data.meta.operatingTotal} วัน)`
                : 'ยังไม่มีรายการลาที่อนุมัติแล้วในช่วงที่เลือก';
            const testWarn = data.meta.testAccounts.length > 0
                ? `<div class="mt-1 text-[11px] font-bold text-rose-700">⚠️ พบบัญชีที่คล้ายบัญชีทดสอบรวมอยู่ในการคำนวณ: ${esc(data.meta.testAccounts.join(', '))} (แนะนำตั้ง Inactive ในระบบจริง)</div>`
                : '';

            el.innerHTML = `
                <div class="p-3.5 rounded-2xl border ${r.grade.cls} text-xs space-y-1.5">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div class="flex items-center gap-2 flex-wrap">
                            <span class="px-2 py-0.5 rounded-lg font-extrabold text-[11px] ${r.grade.badgeCls}">ความน่าเชื่อถือ ${r.score}/100 • ${esc(r.grade.label)}</span>
                            <span class="font-semibold">ช่วงข้อมูลจริง: ${esc(periodTxt)}</span>
                        </div>
                        <span class="font-semibold opacity-80">α = ${data.meta.alpha} • ช่วง CI ${data.meta.ciPct}%</span>
                    </div>
                    <div class="grid grid-cols-2 md:grid-cols-5 gap-2 pt-1">
                        ${r.components.map(c => `
                            <div class="bg-white/75 rounded-xl px-2.5 py-1.5 border border-black/5">
                                <div class="text-[10px] font-semibold opacity-75">${esc(c.label)}</div>
                                <div class="font-extrabold text-[11px]">${esc(c.val)} <span class="font-normal opacity-70">(${c.pts}/${c.max})</span></div>
                            </div>
                        `).join('')}
                    </div>
                    ${testWarn}
                </div>
            `;
        },

        _renderKpiStrip(data) {
            const el = document.getElementById('analyticsKpiStrip');
            if (!el) return;
            const dSign = data.liability.netChange90 > 0 ? '+' : '';
            const dColor = data.liability.netChange90 > 0 ? 'text-rose-700' : 'text-emerald-700';

            el.innerHTML = `
                <div class="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200">
                    <div class="text-[11px] font-bold text-indigo-700">หนี้วันบวกสะสมรวม (D)</div>
                    <div class="text-xl font-extrabold text-indigo-950 mt-0.5">${data.liability.currTotalD} <span class="text-xs font-medium">วัน</span></div>
                    <div class="text-[11px] font-semibold mt-0.5 ${dColor}">เทียบ 90 วันก่อน: ${dSign}${data.liability.netChange90} วัน</div>
                </div>
                <div class="p-3.5 rounded-2xl ${data.expiry.summary.highCount > 0 ? 'bg-amber-50 border-amber-300' : 'bg-emerald-50 border-emerald-200'} border">
                    <div class="text-[11px] font-bold text-slate-700">พักร้อนยังไม่จอง (${esc(data.expiry.summary.cycleLabel)})</div>
                    <div class="text-xl font-extrabold text-slate-900 mt-0.5">${data.expiry.summary.totalUnbookedV} <span class="text-xs font-medium">วัน</span></div>
                    <div class="text-[11px] text-amber-800 font-semibold mt-0.5">กลุ่มเสี่ยงสูง ${data.expiry.summary.highCount} คน • เหลือ ${data.expiry.summary.daysUntilExpiry} วัน</div>
                </div>
                <div class="p-3.5 rounded-2xl ${data.forward.riskyDays.length > 0 ? 'bg-rose-50 border-rose-200' : 'bg-emerald-50 border-emerald-200'} border">
                    <div class="text-[11px] font-bold text-slate-700">วันเสี่ยงอัตรากำลัง (${data.meta.forecastDays} วัน)</div>
                    <div class="text-xl font-extrabold ${data.forward.riskyDays.length > 0 ? 'text-rose-700' : 'text-emerald-700'} mt-0.5">${data.forward.riskyDays.length} <span class="text-xs font-medium">วัน</span></div>
                    <div class="text-[11px] text-slate-600 mt-0.5">เกณฑ์เฝ้าระวัง ≥ ${data.meta.clashThreshold} คน/วัน</div>
                </div>
                <div class="p-3.5 rounded-2xl ${data.burnout.flaggedCount > 0 ? 'bg-purple-50 border-purple-200' : 'bg-slate-50 border-slate-200'} border">
                    <div class="text-[11px] font-bold text-purple-800">ไม่ได้ลาเกิน ${data.meta.burnoutThreshold} วัน</div>
                    <div class="text-xl font-extrabold text-purple-950 mt-0.5">${data.burnout.flaggedCount} <span class="text-xs font-medium">/ ${data.meta.userCount} คน</span></div>
                    <div class="text-[11px] text-purple-700 mt-0.5">สัญญาณชวนวางแผนพักผ่อน</div>
                </div>
            `;
        },

        _renderOverview(data) {
            const panel = document.getElementById('anPanel-overview');
            if (!panel) return;
            if (data.meta.approvedCount === 0) {
                panel.innerHTML = `<div class="p-6 text-center text-sm text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">ยังไม่มีข้อมูลการลาที่อนุมัติแล้วในช่วงเวลาที่เลือก</div>`;
                return;
            }

            const q = data.quota;
            const peakText = q.peakMonths.map(m => m.name).join(', ') || '-';
            const maxMonthVal = Math.max(...q.monthlyAvgPerYear, 1);
            const weekdayAvg = q.weekdayTotals.map(v => v / data.meta.effectiveYears);
            const maxDowVal = Math.max(...weekdayAvg.slice(1), 1);
            const spanNote = data.meta.spanDays < 365
                ? `<span class="text-amber-700 font-semibold"> (ข้อมูลจริง ~${round1(data.meta.spanDays / 30)} เดือน ยังไม่ครบปี ตัวเลขรายปีเป็นค่าประมาณ)</span>`
                : '';

            const burnText = data.liability.burnRatioPct !== null
                ? `อัตราการระบายวันบวก 90 วันล่าสุด <strong>${data.liability.burnRatioPct}%</strong> (เพิ่ม +${data.liability.dAddedLast90} / ใช้ไป -${data.liability.dUsedLast90} วัน)`
                : `90 วันล่าสุด: เพิ่ม +${data.liability.dAddedLast90} วัน / ใช้ไป -${data.liability.dUsedLast90} วัน`;
            const clearNote = data.liability.monthsToClear !== null
                ? ` • หากใช้ในอัตราเฉลี่ยปัจจุบันจะระบายยอดคงค้างหมดใน ~<strong>${data.liability.monthsToClear} เดือน</strong> (กรณีไม่เติมเพิ่ม)`
                : '';

            const meanCiTxt = q.meanCI ? `[${round1(q.meanCI.low)} – ${round1(q.meanCI.high)}]` : '-';
            const p80CiTxt = q.p80CI ? `[${round1(q.p80CI.low)} – ${round1(q.p80CI.high)}]` : '-';
            const skewTxt = q.skewnessAnnual !== null
                ? `${round2(q.skewnessAnnual)} (${Math.abs(q.skewnessAnnual) > 1 ? 'เบ้สูง — ควรใช้ Median/P80' : (Math.abs(q.skewnessAnnual) > 0.5 ? 'เบ้ปานกลาง' : 'ใกล้เคียงสมมาตร')})`
                : '-';
            const cvTxt = q.cvAnnualPct !== null ? `${round1(q.cvAnnualPct)}%` : '-';
            const outlierTxt = q.outlierUsers.length > 0
                ? q.outlierUsers.map(x => `${esc(x.name)} (${x.val})`).join(', ')
                : 'ไม่พบค่าผิดปกติเกินเกณฑ์ Tukey 1.5×IQR';

            panel.innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div class="p-4 rounded-2xl bg-indigo-50 border border-indigo-200">
                        <p class="text-xs font-bold text-indigo-700">แนะนำโควต้าสูงสุดต่อปี (อิง P80)</p>
                        <p class="text-2xl font-extrabold text-indigo-950 mt-1">${q.recYearlyQuota} <span class="text-sm font-medium">วัน/ปี</span></p>
                        <p class="text-[11px] text-indigo-800 mt-1">P80: <strong>${q.p80Annual.toFixed(1)}</strong> (${data.meta.ciPct}% Bootstrap CI: ${p80CiTxt})</p>
                        <p class="text-[11px] text-indigo-700">Median: ${q.medianAnnual.toFixed(1)} | IQR: ${round1(q.q1Annual)}–${round1(q.q3Annual)} วัน</p>
                    </div>
                    <div class="p-4 rounded-2xl bg-teal-50 border border-teal-200">
                        <p class="text-xs font-bold text-teal-700">แนะนำโควต้าสูงสุดต่อเดือน</p>
                        <p class="text-xl font-extrabold text-teal-950 mt-1">ปกติ ${q.recNormalMonth} วัน <span class="text-xs font-semibold text-rose-600">/ เดือนพีค ${q.recPeakMonth} วัน</span></p>
                        <p class="text-[11px] text-teal-700 mt-1">เดือนที่ลาหนาแน่นสุด: <strong>${esc(peakText)}</strong></p>
                        <p class="text-[10px] text-teal-600 mt-0.5">* อิง (P80 ÷ 12) × ตัวคูณ 1.5 (ปกติ) และ 1.1 (พีค)</p>
                    </div>
                    <div class="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                        <p class="text-xs font-bold text-amber-800">ฐานข้อมูล & รายละเอียดการกระจาย</p>
                        <p class="text-2xl font-extrabold text-amber-950 mt-1">${data.meta.approvedCount} <span class="text-sm font-medium">รายการ</span></p>
                        <p class="text-[11px] text-amber-800 mt-1">พนักงาน ${data.meta.userCount} คน${spanNote}</p>
                        <p class="text-[10px] text-amber-700 mt-0.5">รายการตรงวันหยุด/อา.: ${data.meta.offDayEvents} รายการ (แยกออกจาก χ²)</p>
                    </div>
                </div>

                <!-- Descriptive Statistics Detail Table -->
                <div class="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <h4 class="font-bold text-slate-900 text-sm">📐 ค่าสถิติเชิงพรรณนา & ความไม่แน่นอนของยอดลาต่อคน (วัน/ปี)</h4>
                        <span class="text-[11px] text-slate-500">ดูคำจำกัดความได้ที่แท็บ "คำจำกัดความ & สูตร"</span>
                    </div>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
                        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                            <div class="text-[10px] text-slate-500 font-semibold">ค่าเฉลี่ย (Mean ± SD)</div>
                            <div class="font-extrabold text-slate-900">${round1(q.meanAnnual)} ± ${round1(q.sdAnnual)} วัน</div>
                        </div>
                        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                            <div class="text-[10px] text-slate-500 font-semibold">${data.meta.ciPct}% CI ของค่าเฉลี่ย (t-dist)</div>
                            <div class="font-extrabold text-slate-900">${meanCiTxt} วัน</div>
                        </div>
                        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                            <div class="text-[10px] text-slate-500 font-semibold">ความเบ้ (Skewness G₁)</div>
                            <div class="font-extrabold text-slate-900">${skewTxt}</div>
                        </div>
                        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                            <div class="text-[10px] text-slate-500 font-semibold">การแปรผัน (CV)</div>
                            <div class="font-extrabold text-slate-900">${cvTxt}</div>
                        </div>
                    </div>
                    <div class="text-xs text-slate-600 pt-1">
                        <strong>ค่าผิดปกติ (Outliers นอกช่วง [${round1(q.lowerFence)} – ${round1(q.upperFence)}]):</strong> ${outlierTxt}
                        ${data.meta.userCount < 10 ? '<span class="ml-2 text-amber-700 font-semibold">• หมายเหตุ: n < 10 ช่วง Bootstrap CI อาจแคบกว่าความจริง</span>' : ''}
                    </div>
                </div>

                <div class="p-4 rounded-2xl bg-white border border-slate-200 text-xs md:text-sm text-slate-700 space-y-1.5">
                    <div class="font-bold text-slate-900">🔥 แนวโน้มภาระวันบวกสะสม (D Liability & Burn-Rate • เชิงพรรณนา)</div>
                    <p>${burnText}${clearNote} • คงเหลือเฉลี่ย <strong>${data.liability.avgGeneralRemain} วัน/คน</strong></p>
                    <p class="text-xs ${data.liability.netChange90 > 0 ? 'text-rose-700' : 'text-emerald-700'} font-semibold">
                        ${data.liability.netChange90 > 0
                            ? `⚠️ หนี้วันบวกสะสมรวมเพิ่มขึ้น ${data.liability.netChange90} วันในรอบ 90 วัน — อาจพิจารณาขยาย MQL ในเดือนที่คนลาน้อยเพื่อช่วยระบายยอด`
                            : `✅ หนี้วันบวกสะสมอยู่ในภาวะสมดุลหรือลดลง (${data.liability.netChange90} วันในรอบ 90 วัน)`}
                    </p>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                        <h4 class="font-bold text-slate-800 text-sm mb-3">ความหนาแน่นการลาแยกตามเดือน (เฉลี่ยต่อปี)</h4>
                        <div class="space-y-2">
                            ${q.monthlyAvgPerYear.map((val, idx) => {
                                const pct = Math.round((val / maxMonthVal) * 100);
                                const isPeak = q.peakMonths.some(p => p.idx === idx);
                                const ev = data.quota.monthOperating[idx] > 0 ? ` (${q.monthOperating[idx]} วันทำการ)` : '';
                                return `
                                    <div class="flex items-center gap-2 text-xs">
                                        <span class="w-10 font-bold text-slate-700">${MONTH_SHORT[idx]}</span>
                                        <div class="flex-1 bg-slate-200 rounded-full h-3 overflow-hidden" title="วันทำการที่สังเกต${ev}">
                                            <div class="${isPeak ? 'bg-rose-500' : 'bg-indigo-500'} h-3 rounded-full" style="width:${pct}%"></div>
                                        </div>
                                        <span class="w-14 text-right font-semibold ${isPeak ? 'text-rose-600' : 'text-slate-600'}">${val.toFixed(1)} วัน</span>
                                    </div>`;
                            }).join('')}
                        </div>
                    </div>
                    <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                        <h4 class="font-bold text-slate-800 text-sm mb-3">พฤติกรรมการลาแยกตามวันในสัปดาห์ (วัน & จำนวนครั้ง)</h4>
                        <div class="space-y-2.5">
                            ${[1, 2, 3, 4, 5, 6].map(dIdx => {
                                const val = weekdayAvg[dIdx];
                                const pct = Math.round((val / maxDowVal) * 100);
                                return `
                                    <div class="flex items-center gap-2 text-xs">
                                        <span class="w-14 font-bold text-slate-700">${WEEKDAY_TH[dIdx]}</span>
                                        <div class="flex-1 bg-slate-200 rounded-full h-3 overflow-hidden">
                                            <div class="bg-teal-500 h-3 rounded-full" style="width:${pct}%"></div>
                                        </div>
                                        <span class="w-24 text-right font-semibold text-slate-600">${val.toFixed(1)} วัน (${q.weekdayEvents[dIdx]} ครั้ง)</span>
                                    </div>`;
                            }).join('')}
                        </div>
                        <p class="text-[10px] text-slate-500 mt-3">* วันเสาร์ล็อคจำนวนวันเป็น 0.5 วันเสมอ การทดสอบ χ² จึงใช้ "จำนวนครั้ง (Events)" เพื่อลดอคติ</p>
                    </div>
                </div>
            `;
        },

        _renderTests(data) {
            const panel = document.getElementById('anPanel-tests');
            if (!panel) return;
            const t = data.tests;
            const alpha = data.meta.alpha;

            const verdictBadge = (p, testable = true, customText = null) => {
                if (!testable || p === null) return `<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-500 font-bold text-[10px]">ข้อมูลยังไม่พอทดสอบ</span>`;
                if (p < alpha) return `<span class="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold text-[10px]">${customText || 'ปฏิเสธ H₀ (มีนัยสำคัญ)'}</span>`;
                return `<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">${customText || 'ไม่ปฏิเสธ H₀ (ยังไม่พบความต่าง)'}</span>`;
            };

            const reliabilityTag = (ok, warnMsg) => ok
                ? `<span class="text-emerald-700 font-semibold text-[11px]">✅ ผ่านเงื่อนไข</span>`
                : `<span class="text-amber-700 font-semibold text-[11px]">⚠️ ${esc(warnMsg)}</span>`;

            const rows = [];

            // 1. Seasonality
            const st = t.seasonality;
            rows.push({
                name: '1. ฤดูกาลรายเดือน (Seasonality)',
                h0: `ความถี่รายการลาต่อวันทำการเท่ากันทุกเดือนที่สังเกต (${st.activeMonthsCount || 0} เดือน)`,
                h1: 'มีอย่างน้อย 1 เดือนที่ความถี่การลาต่างจากค่าคาดหมาย',
                stat: st.testable ? `χ² = ${round2(st.chi2)} (df = ${st.df}, N = ${st.totalN})` : (st.reason || '-'),
                p: st.testable ? fmtP(st.pValue) : '-',
                effect: st.testable ? `Cohen's w = ${round2(st.cohenW)} (${st.effectLabel})` : '-',
                verdict: verdictBadge(st.pValue, st.testable),
                check: st.testable
                    ? reliabilityTag(st.cochranOk && st.activeMonthsCount >= 12, !st.cochranOk ? `Cochran: E min = ${round1(st.minExpected)} (<5 บ้างช่อง)` : `สังเกต ${st.activeMonthsCount}/12 เดือน`)
                    : `<span class="text-slate-400 text-[11px]">ต้องมีอย่างน้อย 2 เดือน</span>`
            });

            // 2. Weekday
            const wt = t.weekday;
            rows.push({
                name: '2. อิทธิพลวันในสัปดาห์ (Mon–Sat)',
                h0: 'ความถี่รายการลาต่อวันทำการเท่ากันทุกวันทำงาน (จ.–ส.)',
                h1: 'บางวันทำงานมีอัตราการจองลาต่างจากวันอื่น',
                stat: wt.testable ? `χ² = ${round2(wt.chi2)} (df = ${wt.df}, N = ${wt.totalN})` : (wt.reason || '-'),
                p: wt.testable ? fmtP(wt.pValue) : '-',
                effect: wt.testable ? `Cohen's w = ${round2(wt.cohenW)} (${wt.effectLabel})` : '-',
                verdict: verdictBadge(wt.pValue, wt.testable),
                check: wt.testable
                    ? reliabilityTag(wt.cochranOk && wt.totalN >= 30, !wt.cochranOk ? `Cochran: E min = ${round1(wt.minExpected)}` : `N = ${wt.totalN} (ควร ≥ 30)`)
                    : `<span class="text-slate-400 text-[11px]">ข้อมูลไม่พอ</span>`
            });

            // 3. Holiday Bridge
            const hb = t.holidayBridge;
            rows.push({
                name: '3. ลาติดวันหยุดนักขัตฤกษ์ (Bridge)',
                h0: `สัดส่วนรายการลาวันติดหยุดเท่ากับสัดส่วนฐานปฏิทิน (${(hb.p0 * 100).toFixed(1)}%)`,
                h1: 'สัดส่วนแตกต่างจากโอกาสฐานตามปฏิทิน',
                stat: hb.testable ? `Binomial k = ${hb.k}/${hb.n} (${(hb.pObs * 100).toFixed(1)}%)` : 'ไม่มีวันติดวันหยุด/รายการในช่วงนี้',
                p: hb.testable ? fmtP(hb.pValue) : '-',
                effect: hb.testable && hb.rateRatio !== null
                    ? `RR = ${round2(hb.rateRatio)}x | ${data.meta.ciPct}% CI: ${(hb.ci.low * 100).toFixed(1)}–${(hb.ci.high * 100).toFixed(1)}%`
                    : '-',
                verdict: verdictBadge(hb.pValue, hb.testable),
                check: hb.testable
                    ? reliabilityTag(hb.n >= 30, `n = ${hb.n} (ช่วง CI กว้าง)`)
                    : `<span class="text-slate-400 text-[11px]">ไม่มีฐานเปรียบเทียบ</span>`
            });

            // 4. Long-weekend combined
            const lw = t.longWeekend;
            rows.push({
                name: '4. ลาติดวันหยุด + จันทร์/เสาร์',
                h0: `สัดส่วนรายการลาวันขอบสุดสัปดาห์/ติดหยุดเท่ากับฐานปฏิทิน (${(lw.p0 * 100).toFixed(1)}%)`,
                h1: 'สัดส่วนแตกต่างจากโอกาสฐานตามปฏิทิน',
                stat: lw.testable ? `Binomial k = ${lw.k}/${lw.n} (${(lw.pObs * 100).toFixed(1)}%)` : 'ข้อมูลไม่พอ',
                p: lw.testable ? fmtP(lw.pValue) : '-',
                effect: lw.testable && lw.rateRatio !== null
                    ? `RR = ${round2(lw.rateRatio)}x | ${data.meta.ciPct}% CI: ${(lw.ci.low * 100).toFixed(1)}–${(lw.ci.high * 100).toFixed(1)}%`
                    : '-',
                verdict: verdictBadge(lw.pValue, lw.testable),
                check: lw.testable
                    ? reliabilityTag(lw.n >= 30, `n = ${lw.n} (ช่วง CI กว้าง)`)
                    : `<span class="text-slate-400 text-[11px]">ข้อมูลไม่พอ</span>`
            });

            // 5. Queue Fairness Omnibus (FDR)
            const fo = t.fairnessOmnibus;
            rows.push({
                name: '5. ความเท่าเทียมคิวที่ 1 (Omnibus FDR)',
                h0: 'ทุกคนในวันคิวชน (≥2 คน) มีโอกาสได้คิวที่ 1 เท่ากัน (1/k_d)',
                h1: 'มีอย่างน้อย 1 บุคคลได้คิวที่ 1 ต่างจากโอกาสสุ่มหลังปรับ BH FDR',
                stat: fo.totalContestedEvents > 0 ? `Poisson-Binomial (M = ${fo.totalContestedEvents} เหตุการณ์, ทดสอบ ${fo.testedUsers} คน)` : 'ยังไม่มีคิวชนกัน',
                p: (fo.totalContestedEvents >= 3 && fo.minQ !== null) ? `min q = ${fmtP(fo.minQ)}` : '-',
                effect: fo.testedUsers > 0 ? `เด่นก่อนปรับ ${fo.sigRawCount} คน | หลังปรับ FDR ${fo.sigFdrCount} คน` : '-',
                verdict: verdictBadge(fo.minQ, fo.totalContestedEvents >= 3 && fo.testedUsers > 0, fo.isSignificantFDR ? 'ปฏิเสธ H₀ (พบความต่าง FDR)' : 'ไม่ปฏิเสธ H₀ (ไม่พบ FDR)'),
                check: reliabilityTag(fo.totalContestedEvents >= 20, `M = ${fo.totalContestedEvents} (ควร ≥ 20)`)
            });

            panel.innerHTML = `
                <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    <strong>หลักเกณฑ์การอ่านผล:</strong> ทดสอบที่ระดับนัยสำคัญ <strong>α = ${alpha}</strong> (ความเชื่อมั่น ${data.meta.ciPct}%) ภายใต้สมมติฐานความเป็นอิสระของรายการลา (1 รายการจอง = 1 Event) และปรับน้ำหนักค่าคาดหมายตาม <strong>วันทำการจริง</strong> ในช่วง ${formatDateStr(data.meta.obsStartStr)} – ${formatDateStr(data.meta.todayStr)} เพื่อลดผลลัพธ์ลวง
                </div>
                <div class="overflow-x-auto rounded-2xl border border-slate-200">
                    <table class="w-full text-left border-collapse text-xs min-w-[820px]">
                        <thead class="bg-slate-800 text-white">
                            <tr>
                                <th class="p-3 font-bold">การทดสอบ & สมมติฐาน (H₀ / H₁)</th>
                                <th class="p-3 font-bold">ตัวสถิติทดสอบ</th>
                                <th class="p-3 font-bold text-center">p / q-value</th>
                                <th class="p-3 font-bold">ขนาดอิทธิพล / CI</th>
                                <th class="p-3 font-bold text-center">ข้อสรุป (α=${alpha})</th>
                                <th class="p-3 font-bold">ตรวจเงื่อนไข & ความน่าเชื่อถือ</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-200 bg-white align-top">
                            ${rows.map(r => `
                                <tr class="hover:bg-slate-50">
                                    <td class="p-3 max-w-[260px]">
                                        <div class="font-extrabold text-slate-900">${esc(r.name)}</div>
                                        <div class="text-[11px] text-slate-600 mt-0.5"><strong>H₀:</strong> ${esc(r.h0)}</div>
                                        <div class="text-[11px] text-indigo-700"><strong>H₁:</strong> ${esc(r.h1)}</div>
                                    </td>
                                    <td class="p-3 font-mono text-[11px] text-slate-800 whitespace-nowrap">${esc(r.stat)}</td>
                                    <td class="p-3 text-center font-mono font-bold text-slate-900 whitespace-nowrap">${esc(r.p)}</td>
                                    <td class="p-3 text-[11px] text-slate-700">${esc(r.effect)}</td>
                                    <td class="p-3 text-center whitespace-nowrap">${r.verdict}</td>
                                    <td class="p-3">${r.check}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div class="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-1">
                        <div class="font-bold text-indigo-950">🔍 ข้อจำกัดสำคัญของข้อมูลชุดปัจจุบัน</div>
                        <ul class="list-disc list-inside text-indigo-900/90 space-y-0.5">
                            <li>ช่วงสังเกตจริง <strong>${data.meta.spanDays} วัน</strong> ${data.meta.spanDays < 365 ? 'ยังไม่ครบ 1 รอบปี — ระวังอคติจากการแปลงเป็นตัวเลขรายปี (Annualization)' : 'ครอบคลุมครบ 1 รอบปีแล้ว'}</li>
                            <li>การลาต่อเนื่องหลายวันของคนเดียวกันอาจไม่เป็นอิสระเต็มร้อย (Autocorrelation) อาจทำให้ค่า χ² ดูแรงเกินจริงเล็กน้อย</li>
                            <li>ค่า p-value ไม่เท่ากับความสำคัญเชิงบริหารจัดการ ควรดูร่วมกับ Effect Size และสถานการณ์หน้างานเสมอ</li>
                        </ul>
                    </div>
                    <div class="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1">
                        <div class="font-bold text-amber-950">📌 ตัวชี้วัดที่ "ไม่ใช่" การทดสอบสมมติฐานอนุมาน</div>
                        <ul class="list-disc list-inside text-amber-900/90 space-y-0.5">
                            <li><strong>หนี้วันบวกสะสม (D Liability) & Burn-Rate:</strong> เปลี่ยนแปลงตามรอบการเติมโควต้าของ Admin</li>
                            <li><strong>พักร้อนใกล้หมด (V Expiry) & ไม่ได้ลาเกิน ${data.meta.burnoutThreshold} วัน:</strong> เป็นเกณฑ์เตือนภัยเชิงนโยบาย (Heuristic) เพื่อวางแผนอัตรากำลัง</li>
                            <li><strong>Heatmap ล่วงหน้า:</strong> เป็นการนับคิวจองจริง ณ ปัจจุบัน (อนุมัติ + รออนุมัติ)</li>
                        </ul>
                    </div>
                </div>
            `;
        },

        _renderForward(data) {
            const panel = document.getElementById('anPanel-forward');
            if (!panel) return;
            const days = data.forward.days;
            const firstDow = days.length ? days[0].dow : 0;

            const styleMap = {
                ok: 'bg-emerald-50 border-emerald-200 text-emerald-900',
                warn: 'bg-amber-100 border-amber-300 text-amber-950',
                critical: 'bg-rose-100 border-rose-400 text-rose-950',
                conflict: 'bg-purple-100 border-purple-400 text-purple-950',
                off: 'bg-slate-100 border-slate-200 text-slate-400'
            };

            let cells = WEEKDAY_SHORT.map(d => `<div class="text-center text-[10px] font-bold text-slate-500 py-1">${d}</div>`).join('');
            for (let i = 0; i < firstDow; i++) {
                cells += `<div class="rounded-xl bg-slate-50/50 border border-dashed border-slate-200 min-h-[54px]"></div>`;
            }
            cells += days.map(d => {
                const cls = styleMap[d.level] || styleMap.ok;
                const titleAttr = d.names.length ? `${formatDateStr(d.dateStr)}: ${d.names.join(', ')}` : formatDateStr(d.dateStr);
                const sub = d.level === 'conflict'
                    ? `ชนหยุด (${d.totalCount})`
                    : (d.isOff ? (d.holidayName ? 'หยุด' : 'อา.') : (d.totalCount > 0 ? `${d.totalCount} คน (${d.pct}%)` : 'ว่าง'));
                return `
                    <div title="${esc(titleAttr)}" class="rounded-xl border p-1.5 min-h-[54px] flex flex-col justify-between ${cls}">
                        <div class="flex justify-between items-center">
                            <span class="text-[11px] font-extrabold">${d.dayNum}</span>
                            <span class="text-[9px] font-semibold opacity-70">${MONTH_SHORT[d.monthIdx]}</span>
                        </div>
                        <div class="text-[10px] font-bold truncate">${esc(sub)}</div>
                    </div>
                `;
            }).join('');

            const riskyHtml = data.forward.riskyDays.length === 0
                ? `<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">✅ ในช่วง ${data.meta.forecastDays} วันข้างหน้า ยังไม่พบวันที่มีคนจองลาถึงเกณฑ์เฝ้าระวัง (≥ ${data.meta.clashThreshold} คน/วัน)</div>`
                : `<div class="overflow-x-auto rounded-xl border border-slate-200">
                    <table class="w-full text-left border-collapse text-xs min-w-[540px]">
                        <thead class="bg-slate-50 text-slate-700 border-b border-slate-200">
                            <tr>
                                <th class="p-2.5 font-bold">วันที่</th>
                                <th class="p-2.5 font-bold text-center">จำนวนลา</th>
                                <th class="p-2.5 font-bold text-center">สถานะ</th>
                                <th class="p-2.5 font-bold">รายชื่อผู้จอง</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100 bg-white">
                            ${data.forward.riskyDays.map(d => {
                                const badge = d.level === 'conflict'
                                    ? '<span class="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">ชนวันหยุด!</span>'
                                    : (d.level === 'critical'
                                        ? '<span class="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">เสี่ยงสูง</span>'
                                        : '<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">เฝ้าระวัง</span>');
                                return `<tr>
                                    <td class="p-2.5 font-bold whitespace-nowrap">${formatDateStr(d.dateStr)}</td>
                                    <td class="p-2.5 text-center whitespace-nowrap"><strong>${d.totalCount}</strong> (${d.pct}%) <span class="text-slate-400">• อนุมัติ ${d.approvedCount} / รอ ${d.pendingCount}</span></td>
                                    <td class="p-2.5 text-center whitespace-nowrap">${badge}</td>
                                    <td class="p-2.5 text-slate-700">${esc(d.names.join(', '))}</td>
                                </tr>`;
                            }).join('')}
                        </tbody>
                    </table>
                </div>`;

            panel.innerHTML = `
                <div class="flex flex-wrap gap-3 text-[11px] font-semibold text-slate-600">
                    <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded bg-emerald-100 border border-emerald-300"></span> ปกติ (&lt; ${data.meta.clashThreshold} คน)</span>
                    <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded bg-amber-100 border border-amber-300"></span> เฝ้าระวัง (${data.meta.clashThreshold} คน)</span>
                    <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded bg-rose-100 border border-rose-400"></span> เสี่ยงสูง (≥ ${data.meta.clashThreshold + 1} คน)</span>
                    <span class="inline-flex items-center gap-1"><span class="w-3 h-3 rounded bg-purple-100 border border-purple-400"></span> ชนวันหยุด</span>
                </div>
                <div class="grid grid-cols-7 gap-1.5">${cells}</div>
                <div>
                    <h4 class="text-sm font-bold text-slate-800 mb-2">รายการวันที่ต้องวางแผนอัตรากำลัง (${data.forward.riskyDays.length} วัน)</h4>
                    ${riskyHtml}
                </div>
            `;
        },

        _renderExpiry(data) {
            const panel = document.getElementById('anPanel-expiry');
            if (!panel) return;

            const expiryRowsHtml = data.expiry.rows.length === 0
                ? `<tr><td colspan="6" class="p-5 text-center text-slate-400 text-xs">ไม่พบรายชื่อพนักงาน</td></tr>`
                : data.expiry.rows.map(r => {
                    const badge = r.risk === 'high'
                        ? '<span class="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">เสี่ยงสูง</span>'
                        : (r.risk === 'watch'
                            ? '<span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">เฝ้าระวัง</span>'
                            : '<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">ปกติ</span>');
                    return `<tr class="hover:bg-slate-50">
                        <td class="p-2.5 font-semibold text-slate-900 whitespace-nowrap">${esc(r.name)} <span class="text-[10px] text-slate-400 font-normal">(${esc(r.jobTitle)})</span></td>
                        <td class="p-2.5 text-center">${r.limitV}</td>
                        <td class="p-2.5 text-center text-slate-600">${r.approvedV} / ${r.pendingV}</td>
                        <td class="p-2.5 text-center font-extrabold ${r.unbookedV > 0 ? 'text-amber-700' : 'text-emerald-700'}">${r.unbookedV} วัน</td>
                        <td class="p-2.5 text-center text-slate-600">${r.unbookedV > 0 ? `~${r.pacePerMonth} วัน/ด.` : '-'}</td>
                        <td class="p-2.5 text-center whitespace-nowrap">${badge}</td>
                    </tr>`;
                }).join('');

            const burnoutRowsHtml = data.burnout.rows.length === 0
                ? `<tr><td colspan="4" class="p-5 text-center text-slate-400 text-xs">ไม่พบรายชื่อพนักงาน</td></tr>`
                : data.burnout.rows.map(r => {
                    const statusBadge = r.isFlagged
                        ? `<span class="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">ควรชวนวางแผนพัก</span>`
                        : `<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">ปกติ</span>`;
                    const gapText = r.daysSince === null
                        ? 'ยังไม่เคยมีลาอนุมัติ'
                        : `${r.daysSince} วัน (ล่าสุด ${formatDateStr(r.lastLeaveDate)})`;
                    return `<tr class="hover:bg-slate-50">
                        <td class="p-2.5 font-semibold text-slate-900 whitespace-nowrap">${esc(r.name)} <span class="text-[10px] text-slate-400 font-normal">(${esc(r.jobTitle)})</span></td>
                        <td class="p-2.5 text-xs ${r.isFlagged ? 'font-bold text-purple-900' : 'text-slate-600'}">${gapText}</td>
                        <td class="p-2.5 text-xs text-center">${r.nextUpcoming ? `<span class="text-emerald-700 font-semibold">${formatDateStr(r.nextUpcoming)}</span>` : '<span class="text-slate-400">ยังไม่มีจอง</span>'}</td>
                        <td class="p-2.5 text-center whitespace-nowrap">${statusBadge}</td>
                    </tr>`;
                }).join('');

            panel.innerHTML = `
                <div class="space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <h4 class="text-sm font-bold text-slate-800">🌴 วันลาพักร้อน (V) ที่ยังไม่วางแผนลา • รอบ ${esc(data.expiry.summary.cycleLabel)}</h4>
                        <span class="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">ตัดรอบ ${formatDateStr(data.expiry.summary.endStr)} (เหลือ ${data.expiry.summary.daysUntilExpiry} วัน)</span>
                    </div>
                    <p class="text-[11px] text-slate-500">เกณฑ์เสี่ยงสูง: เหลือ ≥ 3 วันและเหลือเวลา ≤ 90 วัน หรือเหลือ ≥ 5 วันและเหลือเวลา ≤ 150 วัน</p>
                    <div class="overflow-x-auto rounded-xl border border-slate-200">
                        <table class="w-full text-left border-collapse text-xs min-w-[560px]">
                            <thead class="bg-slate-50 text-slate-700 border-b border-slate-200">
                                <tr>
                                    <th class="p-2.5 font-bold">ชื่อ-สกุล</th>
                                    <th class="p-2.5 font-bold text-center">สิทธิ์รวม</th>
                                    <th class="p-2.5 font-bold text-center">อนุมัติ / รอ</th>
                                    <th class="p-2.5 font-bold text-center">ยังไม่จอง</th>
                                    <th class="p-2.5 font-bold text-center">เฉลี่ยต้องลา</th>
                                    <th class="p-2.5 font-bold text-center">ความเสี่ยง</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 bg-white">${expiryRowsHtml}</tbody>
                        </table>
                    </div>
                </div>

                <div class="space-y-2">
                    <h4 class="text-sm font-bold text-slate-800">🧠 เฝ้าระวังพนักงานที่พักผ่อนห่าง (เกณฑ์ ≥ ${data.meta.burnoutThreshold} วัน ไม่มีลาอนุมัติ)</h4>
                    <p class="text-[11px] text-slate-500">* เกณฑ์เฝ้าระวังเชิงสุขภาวะทีมเท่านั้น ไม่ควรใช้ประกอบการลงโทษหรือประเมินผลในทางลบ</p>
                    <div class="overflow-x-auto rounded-xl border border-slate-200">
                        <table class="w-full text-left border-collapse text-xs min-w-[560px]">
                            <thead class="bg-slate-50 text-slate-700 border-b border-slate-200">
                                <tr>
                                    <th class="p-2.5 font-bold">ชื่อ-สกุล</th>
                                    <th class="p-2.5 font-bold">ระยะห่างจากลาอนุมัติล่าสุด</th>
                                    <th class="p-2.5 font-bold text-center">คิวจองล่วงหน้า</th>
                                    <th class="p-2.5 font-bold text-center">สถานะ</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 bg-white">${burnoutRowsHtml}</tbody>
                        </table>
                    </div>
                </div>
            `;
        },

        _renderFairness(data) {
            const panel = document.getElementById('anPanel-fairness');
            if (!panel) return;
            const p = data.patterns;
            const hb = data.tests.holidayBridge;
            const lw = data.tests.longWeekend;
            const tot = p.totalApprovedDays || 0;
            const pct = (v) => tot > 0 ? Math.round((v / tot) * 100) : 0;

            const fairBody = data.fairness.totalContestedEvents < 3
                ? `<tr><td colspan="7" class="p-5 text-center text-slate-500 text-xs">ข้อมูลวันที่มีคนจองชนกันยังไม่เพียงพอ (พบ ${data.fairness.totalContestedEvents} เหตุการณ์ ต้องมี ≥ 3)</td></tr>`
                : data.fairness.rows.map(r => {
                    const diffCls = r.isSigFDR ? 'text-rose-700 font-extrabold' : (r.isSigRaw ? 'text-amber-700 font-bold' : 'text-slate-600');
                    const diffTxt = r.delta > 0 ? `+${r.delta}` : `${r.delta}`;
                    const sigBadge = r.isSigFDR
                        ? `<span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">ต่าง (FDR)</span>`
                        : (r.isSigRaw
                            ? `<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">เฝ้าระวัง</span>`
                            : `<span class="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">ปกติ</span>`);
                    return `<tr class="hover:bg-slate-50">
                        <td class="p-2.5 font-semibold text-slate-900 whitespace-nowrap">${esc(r.name)} <span class="text-[10px] text-slate-400 font-normal">(${esc(r.jobTitle)})</span></td>
                        <td class="p-2.5 text-center">${r.contestedDays} วัน</td>
                        <td class="p-2.5 text-center font-bold">${r.firstCount} วัน (${r.winRate}%)</td>
                        <td class="p-2.5 text-center text-slate-600 whitespace-nowrap">${r.expectedFirst} <span class="${diffCls}">(${diffTxt})</span></td>
                        <td class="p-2.5 text-center font-mono text-[11px] whitespace-nowrap">${fmtP(r.pExact)} / <strong>${fmtP(r.qBH)}</strong></td>
                        <td class="p-2.5 text-center whitespace-nowrap">${sigBadge}</td>
                        <td class="p-2.5 text-center text-slate-600">${r.peakContested > 0 ? `${r.peakFirst}/${r.peakContested}` : '-'}</td>
                    </tr>`;
                }).join('');

            const hbLine = hb.testable
                ? `ติดหยุดนักขัตฤกษ์: พบ <strong>${(hb.pObs * 100).toFixed(1)}%</strong> vs ฐานปฏิทิน ${(hb.p0 * 100).toFixed(1)}% (RR = ${round2(hb.rateRatio)}x, p = ${fmtP(hb.pValue)})`
                : 'ติดหยุดนักขัตฤกษ์: ไม่มีวันเปรียบเทียบเพียงพอในช่วงที่สังเกต';
            const lwLine = lw.testable
                ? `รวมติดหยุด+จันทร์/เสาร์: พบ <strong>${(lw.pObs * 100).toFixed(1)}%</strong> vs ฐานปฏิทิน ${(lw.p0 * 100).toFixed(1)}% (RR = ${round2(lw.rateRatio)}x, p = ${fmtP(lw.pValue)})`
                : '';

            panel.innerHTML = `
                <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                    <h4 class="text-sm font-bold text-slate-800">🗓️ การกระจุกตัวช่วงวันหยุดยาว / สุดสัปดาห์ (Long-Weekend Clustering)</h4>
                    <div class="w-full h-5 rounded-full overflow-hidden flex bg-slate-200">
                        <div class="bg-rose-500 h-full" style="width:${pct(p.holidayBridgeDays)}%" title="ติดวันหยุดนักขัตฤกษ์"></div>
                        <div class="bg-amber-400 h-full" style="width:${pct(p.weekendEdgeDays)}%" title="จันทร์/เสาร์ ติดวันอาทิตย์"></div>
                        <div class="bg-teal-500 h-full" style="width:${pct(p.midWeekDays)}%" title="กลางสัปดาห์ (อ.-ศ.)"></div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <div class="bg-white p-2.5 rounded-xl border border-rose-200 flex justify-between"><span><span class="inline-block w-2.5 h-2.5 rounded-full bg-rose-500 mr-1.5"></span>ติดวันหยุดนักขัตฤกษ์</span><strong>${p.holidayBridgeDays} วัน (${pct(p.holidayBridgeDays)}%)</strong></div>
                        <div class="bg-white p-2.5 rounded-xl border border-amber-200 flex justify-between"><span><span class="inline-block w-2.5 h-2.5 rounded-full bg-amber-400 mr-1.5"></span>จันทร์ / เสาร์</span><strong>${p.weekendEdgeDays} วัน (${pct(p.weekendEdgeDays)}%)</strong></div>
                        <div class="bg-white p-2.5 rounded-xl border border-teal-200 flex justify-between"><span><span class="inline-block w-2.5 h-2.5 rounded-full bg-teal-500 mr-1.5"></span>กลางสัปดาห์ (อ.-ศ.)</span><strong>${p.midWeekDays} วัน (${pct(p.midWeekDays)}%)</strong></div>
                    </div>
                    <div class="text-[11px] text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200 space-y-0.5">
                        <div>📐 <strong>เทียบสัดส่วนปฏิทินวันทำการจริง (${p.operatingTotal} วัน):</strong> ${hbLine}</div>
                        ${lwLine ? `<div class="pl-5">${lwLine}</div>` : ''}
                    </div>
                </div>

                <div class="space-y-2">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <h4 class="text-sm font-bold text-slate-800">⚖️ ดัชนีความเท่าเทียมในการได้คิวที่ 1 (Exact Poisson-Binomial + BH FDR)</h4>
                        <span class="text-[11px] font-semibold text-slate-500">นับวันที่มี ≥ 2 คนตำแหน่งเดียวกันจองแข่งกัน (${data.fairness.totalContestedEvents} เหตุการณ์)</span>
                    </div>
                    <div class="overflow-x-auto rounded-xl border border-slate-200">
                        <table class="w-full text-left border-collapse text-xs min-w-[700px]">
                            <thead class="bg-slate-50 text-slate-700 border-b border-slate-200">
                                <tr>
                                    <th class="p-2.5 font-bold">ชื่อ-สกุล</th>
                                    <th class="p-2.5 font-bold text-center">วันคิวชนกัน</th>
                                    <th class="p-2.5 font-bold text-center">ได้คิวที่ 1</th>
                                    <th class="p-2.5 font-bold text-center">คาดหมาย (ผลต่าง)</th>
                                    <th class="p-2.5 font-bold text-center">p / q (BH FDR)</th>
                                    <th class="p-2.5 font-bold text-center">สถานะ (α=${data.meta.alpha})</th>
                                    <th class="p-2.5 font-bold text-center">คิวที่ 1 วันพีค/ติดหยุด</th>
                                </tr>
                            </thead>
                            <tbody class="divide-y divide-slate-100 bg-white">${fairBody}</tbody>
                        </table>
                    </div>
                    <p class="text-[11px] text-slate-500">* คอลัมน์ <strong>p / q</strong>: <strong>p</strong> คือความน่าจะเป็นแบบตรงจาก Poisson-Binomial, <strong>q</strong> คือค่าปรับแก้การทดสอบหลายบุคคล (Benjamini-Hochberg FDR) ป้าย <em>"เฝ้าระวัง"</em> เกิดเมื่อ p &lt; α แต่ q ≥ α (ยังไม่ควรด่วนสรุปว่าลำเอียง) ป้าย <em>"ต่าง (FDR)"</em> เกิดเมื่อ q &lt; α</p>
                </div>
            `;
        },

        _renderGlossary() {
            const panel = document.getElementById('anPanel-glossary');
            if (!panel) return;
            const q = this.glossaryQuery;
            const items = GLOSSARY_ITEMS.filter(it => {
                if (!q) return true;
                return (it.cat + ' ' + it.term + ' ' + it.en + ' ' + it.def + ' ' + it.formula).toLowerCase().includes(q);
            });

            const cardsHtml = items.length === 0
                ? `<div class="p-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">ไม่พบคำจำกัดความที่ตรงกับ "${esc(q)}"</div>`
                : `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    ${items.map(it => `
                        <div class="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-1.5 shadow-sm">
                            <div class="flex items-start justify-between gap-2">
                                <div>
                                    <span class="inline-block px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold mb-1">${esc(it.cat)}</span>
                                    <h5 class="font-extrabold text-xs md:text-sm text-slate-900">${esc(it.term)}</h5>
                                    <div class="text-[10px] font-semibold text-slate-400">${esc(it.en)}</div>
                                </div>
                            </div>
                            <p class="text-xs text-slate-700 leading-relaxed">${esc(it.def)}</p>
                            <div class="text-[11px] font-mono bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-800">${esc(it.formula)}</div>
                        </div>
                    `).join('')}
                </div>`;

            // Keep search input value without resetting cursor focus when typing
            let listBox = document.getElementById('anGlossaryListBox');
            if (!listBox) {
                panel.innerHTML = `
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                        <div class="text-xs text-slate-700 font-semibold">📚 คำจำกัดความ สมมติฐาน และสูตรคำนวณทั้งหมด (${GLOSSARY_ITEMS.length} หัวข้อ)</div>
                        <input type="text" id="anGlossarySearchInput" value="${esc(this.glossaryQuery)}" oninput="LMS_ANALYTICS.filterGlossary(this.value)" placeholder="ค้นหา เช่น p-value, FDR, P80, Wilson..." class="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs outline-none focus:border-indigo-500 sm:w-64">
                    </div>
                    <div id="anGlossaryListBox">${cardsHtml}</div>
                `;
            } else {
                listBox.innerHTML = cardsHtml;
            }
        },

        exportCsv() {
            const d = this.lastReport || this.compute();
            const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
            const rows = [['หมวด', 'หัวข้อ/ชื่อ-สกุล', 'ตำแหน่ง/กลุ่ม', 'ตัวสถิติ/ค่า', 'p/q-value หรือ CI', 'รายละเอียด/เงื่อนไข', 'สถานะ']];

            rows.push(['ความน่าเชื่อถือ', 'Data Reliability Score', d.meta.jobFilter, `${d.reliability.score}/100`, `${d.meta.obsStartStr} to ${d.meta.todayStr}`, `Span ${d.meta.spanDays} วัน | N=${d.meta.approvedCount} | n=${d.meta.userCount} | α=${d.meta.alpha}`, d.reliability.grade.code]);
            rows.push(['สรุปโควต้า', 'แนะนำ AQL (P80)', d.meta.jobFilter, d.quota.recYearlyQuota, d.quota.p80CI ? `${d.meta.ciPct}% CI [${round1(d.quota.p80CI.low)}-${round1(d.quota.p80CI.high)}]` : '-', `Mean ${round1(d.quota.meanAnnual)} ± ${round1(d.quota.sdAnnual)} | Median ${round1(d.quota.medianAnnual)} | IQR ${round1(d.quota.q1Annual)}-${round1(d.quota.q3Annual)} | Skew ${d.quota.skewnessAnnual !== null ? round2(d.quota.skewnessAnnual) : '-'}`, '-']);
            rows.push(['สรุปโควต้า', 'หนี้วันบวกสะสมรวม (D)', d.meta.jobFilter, d.liability.currTotalD, '-', `เทียบ 90 วันก่อน: ${d.liability.netChange90} วัน | Burn ${d.liability.burnRatioPct !== null ? d.liability.burnRatioPct + '%' : '-'}`, '-']);

            const st = d.tests.seasonality;
            rows.push(['ทดสอบสมมติฐาน', 'ฤดูกาลรายเดือน (χ² GoF)', d.meta.jobFilter, st.testable ? `chi2=${round2(st.chi2)} df=${st.df}` : 'N/A', st.testable ? `p=${fmtP(st.pValue)}` : '-', st.testable ? `Cohen w=${round2(st.cohenW)} | CochranOK=${st.cochranOk} | Months=${st.activeMonthsCount}` : (st.reason || '-'), st.testable ? (st.pValue < d.meta.alpha ? 'REJECT_H0' : 'FAIL_TO_REJECT') : 'NA']);

            const wt = d.tests.weekday;
            rows.push(['ทดสอบสมมติฐาน', 'วันในสัปดาห์ จ.-ส. (χ² GoF)', d.meta.jobFilter, wt.testable ? `chi2=${round2(wt.chi2)} df=${wt.df}` : 'N/A', wt.testable ? `p=${fmtP(wt.pValue)}` : '-', wt.testable ? `Cohen w=${round2(wt.cohenW)} | CochranOK=${wt.cochranOk}` : (wt.reason || '-'), wt.testable ? (wt.pValue < d.meta.alpha ? 'REJECT_H0' : 'FAIL_TO_REJECT') : 'NA']);

            const hb = d.tests.holidayBridge;
            rows.push(['ทดสอบสมมติฐาน', 'ลาติดวันหยุด (Exact Binomial)', d.meta.jobFilter, hb.testable ? `${hb.k}/${hb.n} (${(hb.pObs * 100).toFixed(1)}%)` : 'N/A', hb.testable ? `p=${fmtP(hb.pValue)}` : '-', hb.testable ? `p0=${(hb.p0 * 100).toFixed(1)}% | RR=${round2(hb.rateRatio)}x` : '-', hb.testable ? (hb.pValue < d.meta.alpha ? 'REJECT_H0' : 'FAIL_TO_REJECT') : 'NA']);

            const lw = d.tests.longWeekend;
            rows.push(['ทดสอบสมมติฐาน', 'ลาติดวันหยุด+จันทร์/เสาร์', d.meta.jobFilter, lw.testable ? `${lw.k}/${lw.n} (${(lw.pObs * 100).toFixed(1)}%)` : 'N/A', lw.testable ? `p=${fmtP(lw.pValue)}` : '-', lw.testable ? `p0=${(lw.p0 * 100).toFixed(1)}% | RR=${round2(lw.rateRatio)}x` : '-', lw.testable ? (lw.pValue < d.meta.alpha ? 'REJECT_H0' : 'FAIL_TO_REJECT') : 'NA']);

            d.expiry.rows.forEach(r => {
                rows.push(['พักร้อนใกล้หมด (V)', r.name, r.jobTitle, r.unbookedV, '-', `สิทธิ์ ${r.limitV} | อนุมัติ ${r.approvedV} / รอ ${r.pendingV} | เฉลี่ยต้องลา ~${r.pacePerMonth} วัน/ด.`, r.risk]);
            });
            d.forward.riskyDays.forEach(fd => {
                rows.push(['ความเสี่ยงอัตรากำลัง', formatDateStr(fd.dateStr), d.meta.jobFilter, fd.totalCount, '-', fd.names.join('; '), fd.level]);
            });
            d.burnout.rows.forEach(b => {
                rows.push(['เฝ้าระวังพักผ่อน', b.name, b.jobTitle, b.daysSince === null ? 'N/A' : b.daysSince, '-', `ลาล่าสุด: ${b.lastLeaveDate ? formatDateStr(b.lastLeaveDate) : 'ไม่พบ'} | จองถัดไป: ${b.nextUpcoming ? formatDateStr(b.nextUpcoming) : '-'}`, b.isFlagged ? 'flagged' : 'ok']);
            });
            d.fairness.rows.forEach(f => {
                rows.push(['ความเท่าเทียมคิว (PB+FDR)', f.name, f.jobTitle, `${f.firstCount}/${f.contestedDays}`, `p=${fmtP(f.pExact)} | q=${fmtP(f.qBH)}`, `Win ${f.winRate}% | Expected ${f.expectedFirst} (Diff ${f.delta}) | z=${round2(f.zScore)}`, f.isSigFDR ? 'SIG_FDR' : (f.isSigRaw ? 'WATCH_RAW' : 'OK')]);
            });

            const csv = '\uFEFF' + rows.map(r => r.map(q).join(',')).join('\r\n');
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `LMS_Analytics_Stats_${d.meta.todayStr}.csv`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            if (typeof showToast === 'function') showToast('ส่งออกรายงาน Analytics + สถิติ (.csv) สำเร็จ', 'success');
        }
    };

    window.LMS_ANALYTICS = LMS_ANALYTICS;
    window.analyzeLeaveStats = () => LMS_ANALYTICS.run();
})();