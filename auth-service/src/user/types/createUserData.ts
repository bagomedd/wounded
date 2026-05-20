/**
 * @param {string} password Hashed password
 */
export type CreateUserData = {
  login: string;
  password: string;
};
/**
 * @param {string} password Unhashed password
 */
export type LoginUserData = {
  login: string;
  password: string;
};
