import type { Metadata } from "next";
import ReadAloud from "@/components/ReadAloud";

export const metadata: Metadata = { title: "Privacy | Melton Quest" };

export default function Privacy() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-4xl font-bold">Your privacy</h1>
      <p className="mt-4">We want you to feel safe here. In plain words:</p>
      <div className="mt-3">
        <ReadAloud text="We want you to feel safe here. You do not sign in. There are no accounts. We do not store your name, email, address or any other personal details. If you use Photo Check, your photo is not kept. It is sent to Amazon Bedrock, a computer service in the United States, so it can be checked. Then it is gone. Your text size and the cards you collect are saved on your own device. We cannot see them." />
      </div>
      <ul className="mt-4 list-disc space-y-3 pl-6">
        <li>You do not sign in. There are no accounts.</li>
        <li>We do not store your name, email, address or any other personal details.</li>
        <li>
          If you use Photo Check, your photo is not kept. It is sent to Amazon
          Bedrock, a computer service in the United States, so it can be
          checked. Then it is gone. This means the photo leaves the UK for a
          moment.
        </li>
        <li>
          We count how many people use the game each day. The count uses a code
          that changes every day. It is not your address, and it cannot be
          traced back to you.
        </li>
        <li>
          Your text size and the cards you collect are saved on your own
          device, in your browser. We cannot see them.
        </li>
      </ul>
      <p className="mt-4">Please do not put anything private in a photo you send.</p>
    </div>
  );
}
