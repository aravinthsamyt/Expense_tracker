export default function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    currency: user.currency || 'INR',
    dateFormat: user.dateFormat || 'DD/MM/YYYY',
  };
}
