import dayjs from 'dayjs';
import * as Yup from 'yup';

const nameregex = /^[A-Z][a-zA-Z\s]*$/;

export const loginValidationSchema = new Yup.object({
    phoneNumber: Yup
        .string()
        .test(
            "valid-start",
            "Phone number must start with 6, 7, 8, or 9",
            (value) => {
                if (!value) return false;
                return /^[6-9]/.test(value);
            }
        )
        .required("Phone number is required")
        .matches(/^[0-9]{10}$/, "Phone number must be a 10-digit number"),
});

export const verificationValidationSchema = new Yup.object({
    otp: Yup
        .string()
        .required("Full OTP is required")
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
        .max(75, "Email should not exceed 75 characters")
        .matches(
            /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|org|net|edu|gov|mil|in|us|uk|au|ca|eu)$/,
            "Invalid email format"
        )
        .test(
            "must-contain-dot",
            "Invalid email format.Missing '.' in domain.",
            (value) => value && value.includes(".")
        )
        .test(
            "no-invalid-start-end",
            "Invalid email format",
            (value) => value && !/^[^a-zA-Z0-9]|[^a-zA-Z0-9]$/.test(value)
        )
        .test(
            "no-consecutive-dots",
            "Email cannot contain consecutive dots.",
            (value) => value && !/\.\./.test(value)
        )
        .email("Invalid email format")
        .required("Email is required"),
    aadharNumber: Yup
        .string()
        .matches(/^[0-9]{12}$/, "Aadhaar number must be a 12-digit number")
        .required('Enter your Aadhar number'),
    gender: Yup
        .string()
        .required('Gender required'),
    dob: Yup.string()
        .required('DOB required')
        .test(
            'age',
            'Your age must be at least 18 years old',
            (value) => {
                const today = dayjs();
                const birthDate = dayjs(value);
                const age = today.diff(birthDate, 'year');
                return age >= 18;
            }
        ),
    qualification: Yup
        .string()
        .required('Enter your qualification'),
    specialization: Yup
        .string()
        .required('Enter your specialization'),
    experience: Yup
        .string()
        .required('Enter your experience (only numbers)'),
    // shift: Yup
    //     .string()
    //     .required('Select your shift'),
    // preferredWorkingHours: Yup
    //     .string()
    //     .required('Select your shift'),
    // time: Yup
    //     .string()
    //     .required('Select your slot'),
    address: Yup
        .string()
        .required('Enter your address'),

    alternatePhoneNumber: Yup
        .string()
        .test(
            "valid-start",
            "Phone number must start with 6, 7, 8, or 9",
            (value) => {
                if (!value) return false;
                return /^[6-9]/.test(value);
            }
        )
        .required("Phone number is required")
        .matches(/^[0-9]{10}$/, "Phone number must be a 10-digit number"),
    alternatePhoneNumber: Yup
        .string()
        .test(
            "valid-start",
            "Phone number must start with 6, 7, 8, or 9",
            (value) => {
                if (!value) return false;
                return /^[6-9]/.test(value);
            }
        )
        .required("Next of kin phone number is required")
        .matches(/^[0-9]{10}$/, "Next of kin phone number must be a 10-digit number"),
    // document: Yup
    //     .array()
    //     .of(Yup.string().required('Invalid file'))
    //     .min(1, 'Upload at least one document')
    //     .required('Submit document')
})