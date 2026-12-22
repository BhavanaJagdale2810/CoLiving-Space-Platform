export default function getPropertyImageUrl(image) {
  if (!image) return '';

  return image.replace(
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/)/i,
    ''
  );
}
