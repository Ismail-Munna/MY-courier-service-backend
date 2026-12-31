
// export type IRegisterUserPayload = {
//   name: string;
//   email: string;
//   password: string;
//   phone?: string;
//   role?: Role;
//   avatarUrl?: string;
//   // Optional customer specific fields upon registration
//   defaultAddress?: string;
//   city?: string;
//   district?: string;
//   postalCode?: string;
//   alternatePhone?: string;
// };

import { Role } from "../../lib/prisma";

export type IRegisterUserPayload = {
  name: string;
  email: string;
  password: string;
  role?: Role;
  customer?: {
    phone?: string;
    defaultAddress?: string;
    city?: string;
    district?: string;
    postalCode?: string;
    alternatePhone?: string;
  };
};

export type ILoginUserPayload = {
  email: string;
  password: string;
};


export interface IGoogleLoginPayload {
  
  idToken : string
}


export interface IForgotPasswordPayload {
	email : string
}

export interface IResetPasswordPayload {
	 
	email : string;
	
	newPassword: string;
	otp : string
}

export interface IVeryfyEmailPayload {
  otp:string;
  email: string
}