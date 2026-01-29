import { faker } from '@faker-js/faker';

export interface UserData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
}

export function createUserData(overrides: Partial<UserData> = {}): UserData {
  const firstName = overrides.firstName ?? faker.person.firstName();
  const lastName = overrides.lastName ?? faker.person.lastName();
  const username = overrides.username ?? faker.internet.userName({ firstName, lastName });
  const email = overrides.email ?? faker.internet.email({ firstName, lastName });
  const password = overrides.password ?? faker.internet.password(12);

  return {
    firstName,
    lastName,
    username,
    email,
    password,
  } as UserData;
}
