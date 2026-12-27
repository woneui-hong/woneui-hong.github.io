function slugify(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function buildPostFolderName(date, postName) {
  const name = slugify(postName)
  if (!name) return date
  if (name.startsWith(`${date}-`)) return name
  return `${date}-${name}`
}

function buildSlugFromInput(input) {
  if (input.slug) return input.slug
  const dateParts = input.date.split('-')
  const year = dateParts[0]
  const month = dateParts[1]
  const folderName = buildPostFolderName(input.date, input.postName)
  return `${year}/${month}/${folderName}`
}

module.exports = {
  slugify,
  buildPostFolderName,
  buildSlugFromInput,
}
