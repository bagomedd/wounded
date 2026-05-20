export type CreateProfileData = {
  userId: string;
  username: string;
  description?: string;
};

export type UpdateProfileData = {
  userId: string;
  username?: string;
  description?: string;
};
