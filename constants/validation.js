import * as Yup from 'yup';

export const loginValidationSchema = new Yup.object({
    phoneNumber: Yup
        .string()
        .required('Phone number is required')
});

export const verificationValidationSchema = new Yup.object({
    otp: Yup
        .string()
        .required('OTP is required')
})