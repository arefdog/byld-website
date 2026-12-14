---
title: "BYLD Refurb"
layout: "portal"
private: true
# Same access password as the ATLAS portal. To give Refurb its own password,
# replace this with the SHA-256 hash of the new password.
passwordHash: "9981790be1bc452fcf8e68c5f855498a0b14f3ef3bd933b48be188626e0c4751"
eyebrow: "Partner portal"
backUrl: "/"
backLabel: "Back to BYLD"
sitemap:
  disable: true
build:
  list: never
# Documents shown behind the gate: drop the file in static/docs/ and add an
# entry here. "View" opens it in the browser; "Download" saves it.
documents: []
---

<div class="cf-head"><div><h3>Deal cash flow</h3><p>An illustrative deal: adjust the inputs on the left; results update on the right.</p></div><a class="btn btn-ghost btn-sm" href="/refurbmarket/">Market analysis and map →</a></div>

<link rel="stylesheet" href="/css/refurb-cashflow.css?v=11">
<div class="cf" id="cf">
<div class="cf-grid">
<aside class="cf-left">
  <p class="cf-col-h">Inputs</p>
  <div class="cf-controls">
    <label class="cf-ctl"><span>As-is value per m² <b id="cf-ppm-out"></b></span><input id="cf-ppm" type="range" min="1500" max="15000" step="100" value="7000"></label>
    <label class="cf-ctl"><span>Size <b id="cf-m2-out"></b></span><input id="cf-m2" type="range" min="50" max="2000" step="5" value="90"></label>
    <label class="cf-ctl"><span>Works cost <b id="cf-wpm-out"></b></span><input id="cf-wpm" type="range" min="500" max="3000" step="25" value="850"></label>
    <div class="cf-ctl"><span>Payout rule</span><div class="cf-seg"><button type="button" data-k="rule" data-v="A">A · current</button><button type="button" data-k="rule" data-v="B">B · with fee</button></div></div>
    <div class="cf-ctl"><span>VAT on works</span><div class="cf-seg"><button type="button" data-k="vat" data-v="0.21">21%</button><button type="button" data-k="vat" data-v="0.1">10%</button></div></div>
    <label class="cf-ctl"><span>Gain split <b id="cf-split-out"></b></span><input id="cf-split" type="range" min="10" max="90" step="5" value="50"></label>
    <label class="cf-ctl"><span>Sale outcome, today's prices <b id="cf-mult-out"></b></span><input id="cf-mult" type="range" min="1.05" max="2" step="0.01" value="1.25"></label>
    <label class="cf-ctl"><span>Price growth while held <b id="cf-growth-out"></b></span><input id="cf-growth" type="range" min="0" max="6" step="0.5" value="0"></label>
    <label class="cf-ctl"><span>Works duration <b id="cf-works-out"></b></span><input id="cf-works" type="range" min="2" max="9" step="1" value="4"></label>
    <label class="cf-ctl"><span>Time until sale <b id="cf-market-out"></b></span><input id="cf-market" type="range" min="1" max="240" step="1" value="4"></label>
    <label class="cf-ctl"><span>Debt share of costs <b id="cf-debt-out"></b></span><input id="cf-debt" type="range" min="0" max="90" step="5" value="60"></label>
    <label class="cf-ctl"><span>Interest rate <b id="cf-rate-out"></b></span><input id="cf-rate" type="range" min="0" max="15" step="0.25" value="8"></label>
    <div class="cf-ctl"><span>Interest paid by</span><div class="cf-seg"><button type="button" data-k="passfin" data-v="off">BYLD</button><button type="button" data-k="passfin" data-v="on">From sale</button></div></div>
    <div class="cf-ctl"><span>Short-term let while unsold</span><div class="cf-seg"><button type="button" data-k="str" data-v="off">Off</button><button type="button" data-k="str" data-v="on">On</button></div></div>
    <label class="cf-ctl" id="cf-rent-ctl"><span>Net rental yield <b id="cf-rent-out"></b></span><input id="cf-rent" type="range" min="1" max="10" step="0.25" value="4"></label>
  </div>
</aside>
<div class="cf-right">
<section class="cf-s cf-s1">
  <p class="cf-col-h">Results</p>
  <div class="cf-owner">
    <div class="cf-ba">
      <div><p>Property value</p><div class="cf-ba-row"><span>Before</span><b id="cf-pv0"></b></div><div class="cf-ba-row"><span>After renovation</span><b id="cf-pv1"></b></div><div class="cf-ba-d" id="cf-pvd"></div></div>
      <div><p>Owner's money in hand</p><div class="cf-ba-row"><span>Before: sell as-is</span><b id="cf-om0"></b></div><div class="cf-ba-row"><span>After: with BYLD</span><b id="cf-om1"></b></div><div class="cf-ba-d" id="cf-omd"></div></div>
      <div class="cf-bars" id="cf-bars"></div>
    </div>
  </div>
  <div class="cf-kpis">
    <div><p>Sale price</p><b id="cf-sale-out"></b></div>
    <div><p>BYLD costs · peak equity</p><b id="cf-k1"></b></div>
    <div><p>Financing cost</p><b id="cf-k8"></b></div>
    <div><p>BYLD profit after interest</p><b id="cf-k2"></b></div>
    <div><p>Return on equity · IRR / yr</p><b id="cf-k3"></b></div>
    <div><p>Rent: BYLD / owner</p><b id="cf-k7"></b></div>
    <div><p>Owner receives</p><b id="cf-k4"></b></div>
    <div><p>Owner vs cash offer</p><b id="cf-k5"></b></div>
    <div><p>Owner vs listing as-is</p><b id="cf-k6"></b></div>
  </div>
</section>
<section class="cf-s cf-s2">
  <div class="cf-s2-h"><p class="cf-col-h">Timeline and BYLD cash</p><div class="cf-legend"><span><i style="background:#9a3a2b"></i>BYLD cash out</span><span><i style="background:#0a0a0a;height:2px;vertical-align:3px"></i>BYLD equity position</span><span>Total: <b id="cf-total"></b></span></div></div>
  <div class="cf-chart" id="cf-chart"></div>
</section>
<section class="cf-s3">
  <div class="cf-table-wrap"><table>
    <thead><tr><th id="cf-period">Month</th><th>What happens</th><th>BYLD costs</th><th>Loan</th><th>BYLD in</th><th>Cumulative</th><th>Owner</th></tr></thead>
    <tbody id="cf-rows"></tbody>
  </table></div>
  <p class="cf-note">Illustrative only. Works include a 10% contingency; architect 6%, ICIO 3.75%; agent 3.5% + VAT; holding costs €250/month (BYLD under rule A, owner under rule B). Rule B adds a BYLD fee of 10% of capital and protects the as-is value net of the agent fee the owner would pay anyway. The gain split applies to the sale gain and to rental income. Rental income is set as a net yield on the post-refurb value (after operator and cleaning costs) and grows with the price growth rate; it covers holding costs first, and the rest is split each month. Short-term letting adds €8,000 for furnishing and licence, recovered as a BYLD cost. Short-term rental needs a licence and community approval, and under Plan Reside it is banned in residential buildings across Madrid's historic centre, including Chamberí, Salamanca and Retiro; elsewhere it needs independent street access. Sale price grows from today's value at the rate set. Amounts are nominal, not discounted, except IRR. Cash offer assumed 15% below the as-is value. A share of BYLD's costs is borrowed as each cost is paid; interest compounds monthly and the loan plus interest is repaid at the deed. Returns are on BYLD's own equity.</p>
</section>
</div>
</div>
</div>
<script src="/js/refurb-cashflow.js?v=11" defer></script>

Have a property in mind? Email [office@gobyld.com](mailto:office@gobyld.com).
