import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface User {
    id: string;
    username: string;
    role: string;
    fullname?: string;
    email?: string;
  }

  interface Session {
    user: {
      id: string;
      username: string;
      role: string;
      fullname?: string;
      email?: string;
    };
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    username: string;
    role: string;
    fullname?: string;
  }
}
