(() => {
  const ids = ["calc-reward", "calc-claims", "calc-hours", "calc-minimum", "calc-fee"];
  const fields = ids.map(id => document.getElementById(id));
  const output = document.getElementById("calc-output");
  const button = document.getElementById("calc-run");
  if (!button || fields.some(field => !field) || !output) return;

  const isPersian = (document.documentElement.lang || "").toLowerCase().startsWith("fa");
  const format = value => new Intl.NumberFormat(isPersian ? "fa-IR" : "en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 4
  }).format(value);

  button.addEventListener("click", () => {
    if (fields.some(field => field.value.trim() === "")) {
      output.textContent = isPersian
        ? "همه مقادیر را وارد کن؛ اگر کارمزدی وجود ندارد، صفر بنویس."
        : "Enter every value; enter zero if there is no fee.";
      return;
    }
    const values = fields.map(field => Number(field.value));
    if (values.some(value => !Number.isFinite(value) || value < 0)) {
      output.textContent = isPersian
        ? "فقط عدد صفر یا بزرگ‌تر وارد کن."
        : "Enter only numbers greater than or equal to zero.";
      return;
    }

    const [rewardPerClaim, claimsPerHour, hoursPerWeek, minimumWithdrawal, withdrawalFee] = values;
    const gross = rewardPerClaim * claimsPerHour * hoursPerWeek;
    const net = gross - withdrawalFee;
    const reachesMinimum = gross >= minimumWithdrawal;

    output.textContent = isPersian
      ? "پاداش ناخالص هفتگی: " + format(gross) + "؛ پس از کسر یک‌بار کارمزد برداشت: " + format(net) + ". " +
        (reachesMinimum ? "مجموع تخمینی به حداقل برداشت واردشده می‌رسد." : "مجموع تخمینی هنوز به حداقل برداشت واردشده نمی‌رسد.") +
        " این برآورد فرض می‌کند همه دریافت‌ها انجام شوند و نرخ پاداش و کارمزد تغییر نکنند."
      : "Estimated gross weekly rewards: " + format(gross) + "; after one withdrawal fee: " + format(net) + ". " +
        (reachesMinimum ? "The estimate reaches the entered withdrawal minimum." : "The estimate is still below the entered withdrawal minimum.") +
        " This assumes every claim succeeds and reward rates and fees remain unchanged.";
  });
})();
