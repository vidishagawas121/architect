import slugify from 'slugify';

export const createUniqueSlug = async (Model, text, excludeId = null) => {
  const baseSlug =
    slugify(text || 'item', { lower: true, strict: true, trim: true }) || 'item';
  let candidate = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const existing = await Model.findOne(query).select('_id').lean();
    if (!existing) return candidate;
    counter += 1;
    candidate = `${baseSlug}-${counter}`;
  }
};
