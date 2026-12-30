import { redirect } from "next/navigation";

/** 旧 URL を収入画面へ転送する。 */
export default function IncomePage() {
  redirect("/incomes");
}
