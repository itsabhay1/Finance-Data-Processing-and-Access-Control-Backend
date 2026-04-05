const success = (res, data, statusCode = 200) =>
  res.status(statusCode).json({ success: true, ...data });

const paginate = (res, { data, total, page, limit }) =>
  res.status(200).json({
    success: true,
    data,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });

export { success, paginate };
