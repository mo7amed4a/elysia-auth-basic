
export const TextValidation =  (lang:"ar"|"en"="en") => lang==="en" ? {
    password: "Password must be at least 6 characters long",
    email: "Email must be valid",
    registerError:"Failed to create user",
    registerSuccess:"Registered successfully",
    fieldError: (field: string) => `Field ${field} is required`,
    noCorrectData:"Incorrect login data",
    incorrectPassword:"Incorrect password",
    loginSuccess:"Logged in successfully"
} : {
    password: "كلمة المرور يجب أن تكون 6 أحرف على الأقل",
    email: "البريد الألكتروني يجب ان يكون صحيح",
    registerError:"فشل إنشاء المستخدم",
    registerSuccess:"تم التسجيل بنجاح",
    fieldError: (field: string) => `حقل ${field} مطلوب`,
    noCorrectData:"بيانات الدخول غير صحيحة",
    incorrectPassword:"كلمة المرور غير صحيحة",
    loginSuccess:"تم تسجيل الدخول بنجاح"
}