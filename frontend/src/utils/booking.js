const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const calculateNights = (from, to) => {
  if (!from || !to) {
    return 0;
  }

  const difference = to.getTime() - from.getTime();

  if (difference <= 0) {
    return 0;
  }

  return Math.ceil(difference / MS_PER_DAY);
};

export const formatCurrency = (value, currency = "ETB") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
