import nodemailer from 'nodemailer'

interface EmailOptions {
    email: string
    subject: string
    message: string
}

export const sendEmail = async (options: EmailOptions): Promise<void> => {
    // CREATE A TRANSPORTER
    const transport = nodemailer.createTransport({
        host: "sandbox.smtp.mailtrap.io",
        port: 2525,
        auth: {
            user: "3cb5106e2e3bf4",
            pass: "1d4be9ed0d5e98"
        }
    });

    // MAIL OPTIONS
    const mailOptions = {
        from: 'test@test.com', // sender address
        to: options.email,
        subject: options.subject, 
        text: options.message, 
        html: `<h1>Hello world TWO</h1>`
    }

    await transport.sendMail(mailOptions)
}