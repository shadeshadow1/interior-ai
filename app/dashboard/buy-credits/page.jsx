"use client";

import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";
import { eq } from "drizzle-orm";
import { useRouter } from "next/navigation";
import React, { useContext, useState } from "react";
import { UserDetailContext } from "../../_context/UserDetailContext";
import { db } from "../../../config/db";
import { Users } from "../../../config/schema";

function BuyCredits() {
  const [selectedOption, setSelectedOption] = useState();
  const { userDetail, setUserDetail } = useContext(UserDetailContext);
  const router = useRouter();
  const paypalClientId = "test";

  const creditsOption = [
    {
      credits: 5,
      amount: 0.99,
    },
    {
      credits: 10,
      amount: 1.99,
    },
    {
      credits: 25,
      amount: 3.99,
    },
    {
      credits: 50,
      amount: 6.99,
    },
    {
      credits: 100,
      amount: 9.99,
    },
  ];

  const onPaymentSuccess = async () => {
    console.log("payment Success...");

    const newCredits =
      Number(userDetail?.credits || 0) + Number(selectedOption?.credits || 0);

    const result = await db
      .update(Users)
      .set({
        credits: newCredits,
      })
      .where(eq(Users.id, userDetail?.id))
      .returning({ id: Users.id });

    console.log(result);

    if (result) {
      setUserDetail((prev) => ({
        ...prev,
        credits: Number(prev?.credits || 0) + Number(selectedOption?.credits || 0),
      }));
      router.push("/dashboard");
    }
  };

  return (
    <div>
      <div className="text-3xl font-bold text-center mb-10">
        Buy More Credits
      </div>
      <div className="flex flex-row gap-5 justify-center">
        {creditsOption.map((item, index) => (
          <div
            key={index}
            className={`card bg-base-100 w-48 shadow-xl ${
              selectedOption?.credits === item.credits
                ? "border-2 border-primary"
                : ""
            }`}
          >
            <div className="card-body p-4 place-items-center">
              <h2 className="card-title">{item.credits} Credits</h2>
              <p>for ${item.amount}</p>
              <button
                className="btn btn-primary"
                onClick={() => setSelectedOption(item)}
              >
                Select
              </button>
            </div>
          </div>
        ))}
      </div>
      {selectedOption?.amount && (
        <PayPalScriptProvider
          options={{
            clientId: paypalClientId,
            currency: "USD",
            intent: "capture",
            components: "buttons",
          }}
        >
          <div className="max-w-3xl mx-auto mt-4 px-4 text-center">
            <PayPalButtons
              forceReRender={[selectedOption.amount]}
              style={{
                layout: "horizontal",
                width: "100%",
                color: "gold",
                shape: "rect",
                label: "paypal",
                height: 55,
              }}
              createOrder={(data, actions) => {
                return actions?.order.create({
                  purchase_units: [
                    {
                      amount: {
                        value: selectedOption?.amount?.toFixed(2),
                        currency_code: "USD",
                      },
                    },
                  ],
                });
              }}
              onApprove={() => onPaymentSuccess()}
              onCancel={() => console.log("Payment Cancelled")}
            />
            <p className="mt-2 text-gray-500">
              PayPal button for {selectedOption.credits} credits
            </p>
          </div>
        </PayPalScriptProvider>
      )}
    </div>
  );
}

export default BuyCredits;
