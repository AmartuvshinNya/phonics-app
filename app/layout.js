import './globals.css';
export const metadata = { title: 'Дуудлагын дасгал', description: '170 англи үгийг сонсож, дуурайж сурах' };
export default function Layout({ children }) {
  return (<html lang="mn"><head>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&display=swap" />
  </head><body>{children}</body></html>);
}
