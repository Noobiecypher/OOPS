// PaymentPage.js - PayPal Style
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { ordersAPI } from "@/api/api";
import { toast } from "sonner";
import { CreditCard, Lock, Shield, CheckCircle } from "lucide-react";

const PaymentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loadRetailerStats } = useAuth();

  // Get order data passed from checkout
  const { items, deliveryAddress, total, cartItems } = location.state || {};

  const [loading, setLoading] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [cvv, setCvv] = useState("");

  // Format card number with spaces
  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || "";
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length) {
      return parts.join(" ");
    } else {
      return value;
    }
  };

  // Format expiry date MM/YY
  const formatExpiryDate = (value) => {
    const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (v.length >= 2) {
      return v.slice(0, 2) + "/" + v.slice(2, 4);
    }
    return v;
  };

  const handleCardNumberChange = (e) => {
    const formatted = formatCardNumber(e.target.value);
    if (formatted.replace(/\s/g, "").length <= 16) {
      setCardNumber(formatted);
    }
  };

  const handleExpiryChange = (e) => {
    const formatted = formatExpiryDate(e.target.value);
    if (formatted.replace(/\//g, "").length <= 4) {
      setExpiryDate(formatted);
    }
  };

  const handleCvvChange = (e) => {
    const value = e.target.value.replace(/[^0-9]/gi, "");
    if (value.length <= 3) {
      setCvv(value);
    }
  };

  const handlePayment = async (e) => {
    e.preventDefault();

    // Basic validation
    if (!cardNumber || cardNumber.replace(/\s/g, "").length < 16) {
      toast.error("Please enter a valid 16-digit card number");
      return;
    }

    if (!cardName.trim()) {
      toast.error("Please enter cardholder name");
      return;
    }

    if (!expiryDate || expiryDate.length < 5) {
      toast.error("Please enter expiry date (MM/YY)");
      return;
    }

    if (!cvv || cvv.length < 3) {
      toast.error("Please enter CVV");
      return;
    }

    setLoading(true);

    try {
      // Simulate payment processing
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Create order with card payment
      const payload = {
        items: items,
        delivery_address: deliveryAddress,
        payment_method: "card",
        card_last4: cardNumber.slice(-4),
      };

      console.log("🎯 Placing card payment order:", payload);
      const response = await ordersAPI.create(user.id, payload);
      console.log("✅ Order created:", response.data);

      // Update seller stats
      if (cartItems) {
        const sellerIds = [
          ...new Set(cartItems.map((it) => it.product?.seller_id).filter(id => id && id !== "unknown")),
        ];
        sellerIds.forEach((sid) => {
          if (loadRetailerStats) {
            loadRetailerStats(sid);
          }
        });
      }

      toast.success("Payment successful! Order placed.");
      navigate(`/order/${response.data.id}`);
    } catch (error) {
      console.error("❌ Payment error:", error);
      toast.error(error.response?.data?.detail || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!items || !deliveryAddress) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8 text-center">
          <p className="text-gray-600 mb-4">No payment information found.</p>
          <Button onClick={() => navigate("/cart")}>Go to Cart</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* PayPal-style header */}
      <div className="bg-white border-b">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="#003087">
                <path d="M20.905 9.5c.13-1.077-.005-1.811-.477-2.39-.548-.672-1.54-1.01-2.863-1.01h-4.49c-.315 0-.583.23-.632.54l-1.86 11.8c-.037.237.145.453.386.453h2.81l-.194 1.23c-.032.207.127.395.338.395h2.372c.275 0 .508-.2.551-.47l.023-.119.439-2.778.028-.155c.043-.27.276-.47.551-.47h.347c2.422 0 4.317-.983 4.87-3.827.23-1.184.11-2.174-.42-2.867-.165-.216-.371-.395-.609-.535zm-7.023 4.751h1.107c.13 0 .24-.095.26-.223l.51-3.227c.02-.128.13-.223.26-.223h1.545c1.017 0 1.782-.21 2.274-.623.338-.285.556-.655.649-1.103.065-.314.08-.65.046-1.002-.125-.13-.269-.24-.43-.33-.476-.268-1.14-.402-1.973-.402h-2.77c-.13 0-.24.095-.26.223l-.945 5.987c-.02.128.078.246.207.246z"/>
              </svg>
              <div>
                <div className="text-lg font-semibold text-[#003087]">PayPal</div>
                <div className="text-xs text-gray-500">Secure Checkout</div>
              </div>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Shield className="h-4 w-4 text-green-600" />
              <span>Buyer Protection</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Order Summary at top - PayPal style */}
        <Card className="mb-6 border-2 border-gray-200">
          <CardHeader className="bg-gray-50">
            <CardTitle className="text-lg">Review your order</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Items ({items?.length || 0})</span>
                <span className="font-semibold">₹{total?.toLocaleString("en-IN") || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="font-semibold text-green-600">FREE</span>
              </div>
              <div className="border-t pt-3 flex justify-between text-xl font-bold">
                <span>Total</span>
                <span className="text-[#003087]">₹{total?.toLocaleString("en-IN") || 0}</span>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="mt-6 pt-6 border-t">
              <div className="text-sm text-gray-600 mb-2">Delivering to:</div>
              <div className="text-sm font-medium">{deliveryAddress}</div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Method */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Choose a way to pay</h2>
          
          {/* PayPal-style payment options */}
          <div className="space-y-3">
            {/* Debit/Credit Card Option - Selected */}
            <div className="border-2 border-[#0070ba] rounded-lg bg-white shadow-sm">
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full border-4 border-[#0070ba]"></div>
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5 text-gray-700" />
                      <span className="font-semibold text-gray-800">Debit or Credit Card</span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='20' viewBox='0 0 32 20'%3E%3Crect fill='%231434CB' width='32' height='20' rx='2'/%3E%3Ccircle fill='%23EB001B' cx='12' cy='10' r='5'/%3E%3Ccircle fill='%23FF5F00' cx='20' cy='10' r='5'/%3E%3C/svg%3E" alt="Mastercard" className="h-5" />
                    <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='20' viewBox='0 0 32 20'%3E%3Crect fill='%231A1F71' width='32' height='20' rx='2'/%3E%3Ctext x='16' y='14' font-family='Arial' font-size='10' font-weight='bold' fill='white' text-anchor='middle'%3EVISA%3C/text%3E%3C/svg%3E" alt="Visa" className="h-5" />
                  </div>
                </div>

                <form onSubmit={handlePayment} className="space-y-4">
                  {/* Card Number */}
                  <div>
                    <Label htmlFor="cardNumber" className="text-gray-700 text-sm">Card number</Label>
                    <Input
                      id="cardNumber"
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      maxLength={19}
                      required
                      className="mt-1 text-lg tracking-wider border-gray-300 focus:border-[#0070ba] focus:ring-[#0070ba]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Expiry Date */}
                    <div>
                      <Label htmlFor="expiry" className="text-gray-700 text-sm">Expiry date</Label>
                      <Input
                        id="expiry"
                        type="text"
                        placeholder="MM/YY"
                        value={expiryDate}
                        onChange={handleExpiryChange}
                        maxLength={5}
                        required
                        className="mt-1 border-gray-300 focus:border-[#0070ba] focus:ring-[#0070ba]"
                      />
                    </div>

                    {/* CVV */}
                    <div>
                      <Label htmlFor="cvv" className="text-gray-700 text-sm">CVV</Label>
                      <Input
                        id="cvv"
                        type="text"
                        placeholder="123"
                        value={cvv}
                        onChange={handleCvvChange}
                        maxLength={3}
                        required
                        className="mt-1 border-gray-300 focus:border-[#0070ba] focus:ring-[#0070ba]"
                      />
                    </div>
                  </div>

                  {/* Cardholder Name */}
                  <div>
                    <Label htmlFor="cardName" className="text-gray-700 text-sm">Name on card</Label>
                    <Input
                      id="cardName"
                      type="text"
                      placeholder="JOHN DOE"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value.toUpperCase())}
                      required
                      className="mt-1 border-gray-300 focus:border-[#0070ba] focus:ring-[#0070ba]"
                    />
                  </div>

                  {/* Pay Button - PayPal Style */}
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-[#0070ba] hover:bg-[#003087] text-white font-semibold py-6 text-base rounded-full transition-all"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        Processing...
                      </span>
                    ) : (
                      `Pay ₹${total?.toLocaleString("en-IN") || 0}`
                    )}
                  </Button>
                </form>
              </div>
            </div>

            {/* PayPal Account Option */}
            <div className="border rounded-lg bg-white pointer-events-none">
              <div className="p-4 flex items-center gap-3">
                <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                <div className="flex items-center gap-2">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="#003087">
                    <path d="M20.905 9.5c.13-1.077-.005-1.811-.477-2.39-.548-.672-1.54-1.01-2.863-1.01h-4.49c-.315 0-.583.23-.632.54l-1.86 11.8c-.037.237.145.453.386.453h2.81l-.194 1.23c-.032.207.127.395.338.395h2.372c.275 0 .508-.2.551-.47l.023-.119.439-2.778.028-.155c.043-.27.276-.47.551-.47h.347c2.422 0 4.317-.983 4.87-3.827.23-1.184.11-2.174-.42-2.867-.165-.216-.371-.395-.609-.535zm-7.023 4.751h1.107c.13 0 .24-.095.26-.223l.51-3.227c.02-.128.13-.223.26-.223h1.545c1.017 0 1.782-.21 2.274-.623.338-.285.556-.655.649-1.103.065-.314.08-.65.046-1.002-.125-.13-.269-.24-.43-.33-.476-.268-1.14-.402-1.973-.402h-2.77c-.13 0-.24.095-.26.223l-.945 5.987c-.02.128.078.246.207.246z"/>
                  </svg>
                  <span className="font-semibold text-gray-800">PayPal Account</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Security Features */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-gray-700">
              <div className="font-semibold mb-1 flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                Secure Payment
              </div>
              <p className="text-xs">
                Your payment information is encrypted and secure. We use industry-standard SSL encryption to protect your card details.
              </p>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => navigate("/checkout")}
          disabled={loading}
        >
          Back to Checkout
        </Button>

        {/* PayPal Footer */}
        <div className="mt-8 pt-6 border-t text-center text-xs text-gray-500">
          <div className="flex items-center justify-center gap-4 mb-2">
            <span>Secure checkout powered by</span>
            <svg className="h-4" viewBox="0 0 48 16" fill="#003087">
              <path d="M10.4 4.5c-.65-.33-1.6-.5-2.85-.5H4.8c-.3 0-.55.2-.6.47L2.7 12.9c-.03.2.13.38.33.38h1.9c.3 0 .55-.2.6-.47l.42-2.65c.05-.27.3-.47.6-.47h1.38c2.87 0 4.53-1.39 4.97-4.14.2-1.2.01-2.14-.54-2.81-.6-.73-1.66-1.11-3.06-1.11zm.48 4.07c-.25 1.52-1.48 1.52-2.68 1.52h-.68l.48-3.02c.03-.16.16-.28.33-.28h.28c.73 0 1.42 0 1.77.42.21.25.27.63.17 1.11z"/>
            </svg>
          </div>
          <div className="text-gray-400">
            © 2024 PayPal Integration Demo. All rights reserved.
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;