/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    100: '#E6F0EB',
                    500: '#006B3D',
                    600: '#004D2C',
                },
                secondary: {
                    100: '#FFFBE6',
                    500: '#FFD100',
                    600: '#E6BC00',
                },
                neutral: {
                    900: '#1A1A1A',
                    500: '#666666',
                    200: '#E5E5E5',
                }
            }
        },
    },
    plugins: [],
}
