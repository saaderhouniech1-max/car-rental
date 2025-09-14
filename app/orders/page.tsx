import { ParallaxSection } from "@/components/parallax-section"
import { ScrollReveal } from "@/components/scroll-reveal"
import { UserSidebar } from "@/components/user-sidebar"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function OrdersPage() {
  const scheduledOrders = [
    {
      id: "#01245",
      car: "Ferrari Enzo",
      pickup: "Kentucky",
      dropoff: "Michigan",
      pickupDate: "March 14, 2023",
      returnDate: "March 16, 2023",
      status: "scheduled",
    },
    {
      id: "#01245",
      car: "VW Polo",
      pickup: "Philadelphia",
      dropoff: "Washington",
      pickupDate: "March 16, 2023",
      returnDate: "March 18, 2023",
      status: "scheduled",
    },
    {
      id: "#01236",
      car: "Toyota Rav 4",
      pickup: "Baltimore",
      dropoff: "Sacramento",
      pickupDate: "March 19, 2023",
      returnDate: "March 20, 2023",
      status: "scheduled",
    },
  ]

  const completedOrders = [
    {
      id: "#01236",
      car: "Jeep Renegade",
      pickup: "New York",
      dropoff: "Los Angeles",
      pickupDate: "March 2, 2023",
      returnDate: "March 11, 2023",
      status: "completed",
    },
    {
      id: "#01287",
      car: "Hyundai Staria",
      pickup: "Nevada",
      dropoff: "New Mexico",
      pickupDate: "March 6, 2023",
      returnDate: "March 12, 2023",
      status: "completed",
    },
    {
      id: "#01238",
      car: "Range Rover",
      pickup: "Virginia",
      dropoff: "Oregon",
      pickupDate: "March 2, 2023",
      returnDate: "March 13, 2023",
      status: "completed",
    },
    {
      id: "#01287",
      car: "BMW M2",
      pickup: "Kansas City",
      dropoff: "Houston",
      pickupDate: "March 1, 2023",
      returnDate: "March 14, 2023",
      status: "completed",
    },
  ]

  const cancelledOrders = [
    {
      id: "#01263",
      car: "Mini Cooper",
      pickup: "San Francisco",
      dropoff: "Chicago",
      pickupDate: "March 8, 2023",
      returnDate: "March 12, 2023",
      status: "cancelled",
    },
    {
      id: "#01263",
      car: "Ford Raptor",
      pickup: "Georgia",
      dropoff: "Louisiana",
      pickupDate: "March 8, 2023",
      returnDate: "March 13, 2023",
      status: "cancelled",
    },
  ]

  const OrderTable = ({ orders, title }: { orders: any[]; title: string }) => (
    <ScrollReveal>
      <Card className="mb-8">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">{title}</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Order ID</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Car Name</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Pick Up Location</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Drop Off Location</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Pick Up Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Return Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, index) => (
                  <tr key={`${order.id}-${index}`} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 text-blue-600 font-medium">{order.id}</td>
                    <td className="py-3 px-4">{order.car}</td>
                    <td className="py-3 px-4">{order.pickup}</td>
                    <td className="py-3 px-4">{order.dropoff}</td>
                    <td className="py-3 px-4">{order.pickupDate}</td>
                    <td className="py-3 px-4">{order.returnDate}</td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          order.status === "completed"
                            ? "default"
                            : order.status === "cancelled"
                              ? "destructive"
                              : "secondary"
                        }
                        className={
                          order.status === "completed"
                            ? "bg-green-500 hover:bg-green-600"
                            : order.status === "scheduled"
                              ? "bg-orange-500 hover:bg-orange-600"
                              : ""
                        }
                      >
                        {order.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </ScrollReveal>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <ParallaxSection backgroundImage="/images/hero-car.jpg" className="py-20" speed={0.3} overlayOpacity={0.8}>
        <div className="container mx-auto px-4">
          <ScrollReveal className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">My Orders</h1>
          </ScrollReveal>
        </div>
      </ParallaxSection>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="flex gap-8">
          <UserSidebar />

          <div className="flex-1">
            <OrderTable orders={scheduledOrders} title="Scheduled Orders" />
            <OrderTable orders={completedOrders} title="Completed Orders" />
            <OrderTable orders={cancelledOrders} title="Cancelled Orders" />
          </div>
        </div>
      </div>
    </div>
  )
}
