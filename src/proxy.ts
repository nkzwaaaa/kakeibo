export { auth as proxy } from "@/auth";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/expenses/:path*",
    "/income/:path*",
    "/categories/:path*",
    "/settings/:path*",
    "/api/:path*",
  ],
};
