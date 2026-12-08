export function validateActivity(values) {
  if (!values.title.trim()) return 'Enter an activity title.'
  if (values.duration === '' || !Number.isInteger(Number(values.duration)) || Number(values.duration) <= 0) return 'Duration must be a positive whole number.'
  if (values.cost === '' || !Number.isFinite(Number(values.cost)) || Number(values.cost) < 0) return 'Cost must be zero or greater.'
  return ''
}
