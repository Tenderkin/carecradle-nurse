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
});

export const profileValidationSchema = new Yup.object({
    // image: Yup.object({
    //     uri: Yup.string().nullable(),
    //     name: Yup.string().nullable(),
    //     type: Yup.string().nullable(),
    //     size: Yup.number()
    //         .max(5 * 1024 * 1024, "Image size must be less than 5MB") // optional size validation
    //         .nullable(),
    // }).required("Profile image is required"),
    fullName: Yup
        .string()
        .required('Full name is required'),
    email: Yup
        .string()
        .nullable(),
    aadharNumber: Yup
        .string()
        .required('Enter your Aadhar number'),
    gender: Yup
        .string()
        .required('Gender required'),
    dob: Yup
        .string()
        .required('DOB required'),
    qualification: Yup
        .string()
        .required('Enter your qualification'),
    specialization: Yup
        .string()
        .required('Specialized in?'),
    experience: Yup
        .string()
        .required('Your experience (only numbers)'),
    preferredWorkingHours: Yup
        .string()
        .required('Select a shift'),
    time: Yup
        .string()
        .required('Select your slot'),
    address: Yup
        .string()
        .required('Enter your address'),
    // document: Yup
    //     .array()
    //     .of(Yup.string().required('Invalid file'))
    //     .min(1, 'Upload at least one document')
    //     .required('Submit document')
})