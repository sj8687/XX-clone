import { SignInForm } from "@/components/auth/SignIn"

const page = () => {
  return (
        <section className="max-w-[1240px] relative w-screen mx-auto border border-white flex justify-center items-center h-screen">
          <SignInForm/>
        </section>
  )
}

export default page