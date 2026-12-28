import Link from "next/link";
import "./globals.css";
export const metadata={title:"Glynac Compliance Workspace"};
const nav=[["/vdr","Data room"],["/chat","Assistant"],["/tree","Policy tree"],["/admin","Admin"]];
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en" className="dark"><body>
    <header className="flex flex-wrap items-center gap-2 border-b-2 border-gold px-4 py-3">
      <h1 className="mr-auto text-2xl">Glynac</h1>
      {nav.map(([h,l])=><Link key={h} href={h} className="btn">{l}</Link>)}
    </header><main className="p-4">{children}</main></body></html>;
}
