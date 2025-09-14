# 📊 **خارطة طريق لوحة التحكم الذكية**

## 🎯 **المرحلة الأولى: لوحة التحكم الأساسية**

### **1.1 هيكل لوحة التحكم الرئيسية**
```typescript
// src/components/Dashboard/SmartDashboard.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardData } from '../../store/slices/dashboardSlice';

interface DashboardMetrics {
  totalBookings: number;
  totalRevenue: number;
  activeCars: number;
  customerSatisfaction: number;
  averageRating: number;
  pendingBookings: number;
  completedBookings: number;
  cancelledBookings: number;
}

interface ChartData {
  labels: string[];
  datasets: {
    data: number[];
    color?: (opacity: number) => string;
    strokeWidth?: number;
  }[];
}

const SmartDashboard: React.FC = () => {
  const dispatch = useDispatch();
  const dashboardData = useSelector((state: RootState) => state.dashboard);
  const [selectedPeriod, setSelectedPeriod] = useState<'day' | 'week' | 'month' | 'year'>('week');
  const [selectedView, setSelectedView] = useState<'overview' | 'analytics' | 'predictions'>('overview');

  useEffect(() => {
    dispatch(fetchDashboardData(selectedPeriod));
  }, [selectedPeriod, dispatch]);

  const renderMetricsCards = () => (
    <View style={styles.metricsContainer}>
      <View style={styles.metricCard}>
        <Text style={styles.metricValue}>{dashboardData.metrics.totalBookings}</Text>
        <Text style={styles.metricLabel}>إجمالي الحجوزات</Text>
        <Text style={styles.metricChange}>+12% من الأسبوع الماضي</Text>
      </View>

      <View style={styles.metricCard}>
        <Text style={styles.metricValue}>{dashboardData.metrics.totalRevenue.toLocaleString()} ريال</Text>
        <Text style={styles.metricLabel}>إجمالي الإيرادات</Text>
        <Text style={styles.metricChange}>+8% من الأسبوع الماضي</Text>
      </View>

      <View style={styles.metricCard}>
        <Text style={styles.metricValue}>{dashboardData.metrics.activeCars}</Text>
        <Text style={styles.metricLabel}>السيارات النشطة</Text>
        <Text style={styles.metricChange}>+5% من الأسبوع الماضي</Text>
      </View>

      <View style={styles.metricCard}>
        <Text style={styles.metricValue}>{dashboardData.metrics.customerSatisfaction}%</Text>
        <Text style={styles.metricLabel}>رضا العملاء</Text>
        <Text style={styles.metricChange}>+3% من الأسبوع الماضي</Text>
      </View>
    </View>
  );

  const renderRevenueChart = () => (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>الإيرادات الشهرية</Text>
      <LineChart
        data={dashboardData.revenueChart}
        width={Dimensions.get('window').width - 40}
        height={220}
        chartConfig={{
          backgroundColor: '#ffffff',
          backgroundGradientFrom: '#ffffff',
          backgroundGradientTo: '#ffffff',
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          style: {
            borderRadius: 16,
          },
          propsForDots: {
            r: '6',
            strokeWidth: '2',
            stroke: '#007AFF',
          },
        }}
        bezier
        style={styles.chart}
      />
    </View>
  );

  const renderBookingStatusChart = () => (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>حالة الحجوزات</Text>
      <PieChart
        data={[
          {
            name: 'مكتملة',
            population: dashboardData.metrics.completedBookings,
            color: '#4CAF50',
            legendFontColor: '#7F7F7F',
            legendFontSize: 12,
          },
          {
            name: 'معلقة',
            population: dashboardData.metrics.pendingBookings,
            color: '#FF9800',
            legendFontColor: '#7F7F7F',
            legendFontSize: 12,
          },
          {
            name: 'ملغية',
            population: dashboardData.metrics.cancelledBookings,
            color: '#F44336',
            legendFontColor: '#7F7F7F',
            legendFontSize: 12,
          },
        ]}
        width={Dimensions.get('window').width - 40}
        height={220}
        chartConfig={{
          color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
        }}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="15"
        absolute
      />
    </View>
  );

  const renderTopCarsChart = () => (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>أفضل السيارات أداءً</Text>
      <BarChart
        data={dashboardData.topCarsChart}
        width={Dimensions.get('window').width - 40}
        height={220}
        chartConfig={{
          backgroundColor: '#ffffff',
          backgroundGradientFrom: '#ffffff',
          backgroundGradientTo: '#ffffff',
          decimalPlaces: 0,
          color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
          style: {
            borderRadius: 16,
          },
        }}
        style={styles.chart}
        verticalLabelRotation={30}
      />
    </View>
  );

  const renderPeriodSelector = () => (
    <View style={styles.periodSelector}>
      {(['day', 'week', 'month', 'year'] as const).map((period) => (
        <TouchableOpacity
          key={period}
          style={[
            styles.periodButton,
            selectedPeriod === period && styles.selectedPeriodButton,
          ]}
          onPress={() => setSelectedPeriod(period)}
        >
          <Text
            style={[
              styles.periodButtonText,
              selectedPeriod === period && styles.selectedPeriodButtonText,
            ]}
          >
            {period === 'day' && 'اليوم'}
            {period === 'week' && 'الأسبوع'}
            {period === 'month' && 'الشهر'}
            {period === 'year' && 'السنة'}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderViewSelector = () => (
    <View style={styles.viewSelector}>
      <TouchableOpacity
        style={[
          styles.viewButton,
          selectedView === 'overview' && styles.selectedViewButton,
        ]}
        onPress={() => setSelectedView('overview')}
      >
        <Text
          style={[
            styles.viewButtonText,
            selectedView === 'overview' && styles.selectedViewButtonText,
          ]}
        >
          نظرة عامة
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.viewButton,
          selectedView === 'analytics' && styles.selectedViewButton,
        ]}
        onPress={() => setSelectedView('analytics')}
      >
        <Text
          style={[
            styles.viewButtonText,
            selectedView === 'analytics' && styles.selectedViewButtonText,
          ]}
        >
          التحليلات
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.viewButton,
          selectedView === 'predictions' && styles.selectedViewButton,
        ]}
        onPress={() => setSelectedView('predictions')}
      >
        <Text
          style={[
            styles.viewButtonText,
            selectedView === 'predictions' && styles.selectedViewButtonText,
          ]}
        >
          التنبؤات
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderOverview = () => (
    <ScrollView style={styles.container}>
      {renderPeriodSelector()}
      {renderMetricsCards()}
      {renderRevenueChart()}
      {renderBookingStatusChart()}
      {renderTopCarsChart()}
    </ScrollView>
  );

  const renderAnalytics = () => (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>تحليلات متقدمة</Text>
      {/* سيتم إضافة المزيد من التحليلات هنا */}
    </ScrollView>
  );

  const renderPredictions = () => (
    <ScrollView style={styles.container}>
      <Text style={styles.sectionTitle}>التنبؤات الذكية</Text>
      {/* سيتم إضافة التنبؤات هنا */}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      {renderViewSelector()}
      {selectedView === 'overview' && renderOverview()}
      {selectedView === 'analytics' && renderAnalytics()}
      {selectedView === 'predictions' && renderPredictions()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  periodSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    backgroundColor: '#ffffff',
    marginBottom: 8,
  },
  periodButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  selectedPeriodButton: {
    backgroundColor: '#007AFF',
  },
  periodButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  selectedPeriodButtonText: {
    color: '#ffffff',
  },
  viewSelector: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 8,
    marginBottom: 8,
  },
  viewButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  selectedViewButton: {
    backgroundColor: '#007AFF',
  },
  viewButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  selectedViewButtonText: {
    color: '#ffffff',
  },
  metricsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  metricChange: {
    fontSize: 12,
    color: '#4CAF50',
  },
  chartContainer: {
    backgroundColor: '#ffffff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    padding: 16,
  },
});

export default SmartDashboard;
```

### **1.2 نظام التحليلات الذكية**
```typescript
// src/services/AnalyticsService.ts
import { DashboardMetrics, ChartData } from '../types/dashboard';

interface AnalyticsInsight {
  type: 'trend' | 'anomaly' | 'opportunity' | 'warning';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  impact: number; // 0-100
  recommendations: string[];
  data: any;
}

interface PerformanceMetrics {
  conversionRate: number;
  averageBookingValue: number;
  customerLifetimeValue: number;
  churnRate: number;
  repeatBookingRate: number;
  averageResponseTime: number;
}

class SmartAnalyticsService {
  private historicalData: any[] = [];
  private insights: AnalyticsInsight[] = [];

  async generateDashboardData(period: string): Promise<{
    metrics: DashboardMetrics;
    revenueChart: ChartData;
    topCarsChart: ChartData;
    insights: AnalyticsInsight[];
  }> {
    // جمع البيانات التاريخية
    const data = await this.fetchHistoricalData(period);
    
    // حساب المقاييس الأساسية
    const metrics = this.calculateMetrics(data);
    
    // إنشاء الرسوم البيانية
    const revenueChart = this.createRevenueChart(data);
    const topCarsChart = this.createTopCarsChart(data);
    
    // توليد الرؤى الذكية
    const insights = await this.generateInsights(data, metrics);
    
    return {
      metrics,
      revenueChart,
      topCarsChart,
      insights,
    };
  }

  private async fetchHistoricalData(period: string): Promise<any[]> {
    // محاكاة جلب البيانات التاريخية
    const now = new Date();
    const data = [];
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      data.push({
        date: date.toISOString().split('T')[0],
        bookings: Math.floor(Math.random() * 50) + 20,
        revenue: Math.floor(Math.random() * 10000) + 5000,
        activeCars: Math.floor(Math.random() * 20) + 80,
        satisfaction: Math.floor(Math.random() * 20) + 80,
      });
    }
    
    return data;
  }

  private calculateMetrics(data: any[]): DashboardMetrics {
    const totalBookings = data.reduce((sum, day) => sum + day.bookings, 0);
    const totalRevenue = data.reduce((sum, day) => sum + day.revenue, 0);
    const averageSatisfaction = data.reduce((sum, day) => sum + day.satisfaction, 0) / data.length;
    
    return {
      totalBookings,
      totalRevenue,
      activeCars: data[data.length - 1].activeCars,
      customerSatisfaction: Math.round(averageSatisfaction),
      averageRating: 4.2, // سيتم حسابها من قاعدة البيانات
      pendingBookings: Math.floor(totalBookings * 0.15),
      completedBookings: Math.floor(totalBookings * 0.75),
      cancelledBookings: Math.floor(totalBookings * 0.10),
    };
  }

  private createRevenueChart(data: any[]): ChartData {
    return {
      labels: data.slice(-7).map(day => day.date.slice(5)), // آخر 7 أيام
      datasets: [
        {
          data: data.slice(-7).map(day => day.revenue),
          color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
          strokeWidth: 2,
        },
      ],
    };
  }

  private createTopCarsChart(data: any[]): ChartData {
    const topCars = [
      { name: 'Toyota Camry', bookings: 45 },
      { name: 'Honda Civic', bookings: 38 },
      { name: 'BMW X5', bookings: 32 },
      { name: 'Mercedes C-Class', bookings: 28 },
      { name: 'Audi A4', bookings: 25 },
    ];

    return {
      labels: topCars.map(car => car.name),
      datasets: [
        {
          data: topCars.map(car => car.bookings),
          color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
        },
      ],
    };
  }

  async generateInsights(data: any[], metrics: DashboardMetrics): Promise<AnalyticsInsight[]> {
    const insights: AnalyticsInsight[] = [];

    // تحليل الاتجاهات
    const trends = this.analyzeTrends(data);
    insights.push(...trends);

    // كشف الشذوذ
    const anomalies = this.detectAnomalies(data);
    insights.push(...anomalies);

    // تحديد الفرص
    const opportunities = this.identifyOpportunities(data, metrics);
    insights.push(...opportunities);

    // تحليل الأداء
    const performanceInsights = this.analyzePerformance(data, metrics);
    insights.push(...performanceInsights);

    return insights.sort((a, b) => b.impact - a.impact);
  }

  private analyzeTrends(data: any[]): AnalyticsInsight[] {
    const insights: AnalyticsInsight[] = [];
    
    // تحليل اتجاه الإيرادات
    const revenueTrend = this.calculateTrend(data.map(day => day.revenue));
    if (revenueTrend > 0.1) {
      insights.push({
        type: 'trend',
        title: 'ارتفاع في الإيرادات',
        description: `الإيرادات في ارتفاع بنسبة ${(revenueTrend * 100).toFixed(1)}%`,
        severity: 'low',
        impact: 70,
        recommendations: [
          'زيادة عدد السيارات المتاحة',
          'تحسين استراتيجية التسعير',
          'تعزيز جهود التسويق',
        ],
        data: { trend: revenueTrend },
      });
    }

    // تحليل اتجاه الحجوزات
    const bookingTrend = this.calculateTrend(data.map(day => day.bookings));
    if (bookingTrend < -0.05) {
      insights.push({
        type: 'warning',
        title: 'انخفاض في الحجوزات',
        description: `الحجوزات في انخفاض بنسبة ${Math.abs(bookingTrend * 100).toFixed(1)}%`,
        severity: 'medium',
        impact: 60,
        recommendations: [
          'مراجعة استراتيجية التسويق',
          'تحسين تجربة المستخدم',
          'عرض عروض خاصة',
        ],
        data: { trend: bookingTrend },
      });
    }

    return insights;
  }

  private detectAnomalies(data: any[]): AnalyticsInsight[] {
    const insights: AnalyticsInsight[] = [];
    
    // كشف الشذوذ في الإيرادات
    const revenueAnomalies = this.findAnomalies(data.map(day => day.revenue));
    revenueAnomalies.forEach((anomaly, index) => {
      if (anomaly.isAnomaly) {
        insights.push({
          type: 'anomaly',
          title: 'شذوذ في الإيرادات',
          description: `تم اكتشاف شذوذ في الإيرادات في ${data[index].date}`,
          severity: anomaly.value > anomaly.threshold ? 'high' : 'medium',
          impact: 50,
          recommendations: [
            'فحص أسباب الشذوذ',
            'مراجعة البيانات',
            'تحديث النماذج التنبؤية',
          ],
          data: { anomaly, date: data[index].date },
        });
      }
    });

    return insights;
  }

  private identifyOpportunities(data: any[], metrics: DashboardMetrics): AnalyticsInsight[] {
    const insights: AnalyticsInsight[] = [];
    
    // فرصة تحسين رضا العملاء
    if (metrics.customerSatisfaction < 85) {
      insights.push({
        type: 'opportunity',
        title: 'تحسين رضا العملاء',
        description: `رضا العملاء أقل من المستوى المستهدف (${metrics.customerSatisfaction}%)`,
        severity: 'medium',
        impact: 80,
        recommendations: [
          'تحسين جودة الخدمة',
          'تدريب الموظفين',
          'إضافة ميزات جديدة',
          'تحسين تجربة المستخدم',
        ],
        data: { currentSatisfaction: metrics.customerSatisfaction },
      });
    }

    // فرصة زيادة معدل التحويل
    const conversionRate = this.calculateConversionRate(data);
    if (conversionRate < 0.15) {
      insights.push({
        type: 'opportunity',
        title: 'زيادة معدل التحويل',
        description: `معدل التحويل منخفض (${(conversionRate * 100).toFixed(1)}%)`,
        severity: 'medium',
        impact: 75,
        recommendations: [
          'تحسين عملية الحجز',
          'إضافة عروض خاصة',
          'تحسين تصميم الموقع',
          'إضافة شهادات العملاء',
        ],
        data: { conversionRate },
      });
    }

    return insights;
  }

  private analyzePerformance(data: any[], metrics: DashboardMetrics): AnalyticsInsight[] {
    const insights: AnalyticsInsight[] = [];
    
    // تحليل كفاءة استخدام السيارات
    const utilizationRate = this.calculateUtilizationRate(data);
    if (utilizationRate < 0.7) {
      insights.push({
        type: 'opportunity',
        title: 'تحسين كفاءة استخدام السيارات',
        description: `معدل استخدام السيارات منخفض (${(utilizationRate * 100).toFixed(1)}%)`,
        severity: 'medium',
        impact: 65,
        recommendations: [
          'تحسين جدولة السيارات',
          'إضافة مواقع جديدة',
          'تحسين استراتيجية التسعير',
          'عرض عروض للمواسم المنخفضة',
        ],
        data: { utilizationRate },
      });
    }

    return insights;
  }

  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;
    
    const n = values.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = values.reduce((sum, val) => sum + val, 0);
    const sumXY = values.reduce((sum, val, index) => sum + val * index, 0);
    const sumX2 = values.reduce((sum, val, index) => sum + index * index, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const averageY = sumY / n;
    
    return slope / averageY; // معدل التغير النسبي
  }

  private findAnomalies(values: number[]): Array<{ isAnomaly: boolean; value: number; threshold: number }> {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const variance = values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    const stdDev = Math.sqrt(variance);
    
    return values.map(value => ({
      isAnomaly: Math.abs(value - mean) > 2 * stdDev,
      value,
      threshold: mean + 2 * stdDev,
    }));
  }

  private calculateConversionRate(data: any[]): number {
    // محاكاة حساب معدل التحويل
    const totalVisitors = data.reduce((sum, day) => sum + day.bookings * 10, 0); // افتراض أن كل حجز يمثل 10 زائر
    const totalBookings = data.reduce((sum, day) => sum + day.bookings, 0);
    
    return totalBookings / totalVisitors;
  }

  private calculateUtilizationRate(data: any[]): number {
    // محاكاة حساب معدل استخدام السيارات
    const totalCarDays = data.reduce((sum, day) => sum + day.activeCars, 0);
    const totalBookedDays = data.reduce((sum, day) => sum + day.bookings, 0);
    
    return totalBookedDays / totalCarDays;
  }

  async generatePredictions(period: string): Promise<{
    revenueForecast: ChartData;
    bookingForecast: ChartData;
    demandForecast: ChartData;
  }> {
    // توليد التنبؤات المستقبلية
    const revenueForecast = this.generateRevenueForecast(period);
    const bookingForecast = this.generateBookingForecast(period);
    const demandForecast = this.generateDemandForecast(period);
    
    return {
      revenueForecast,
      bookingForecast,
      demandForecast,
    };
  }

  private generateRevenueForecast(period: string): ChartData {
    // محاكاة تنبؤ الإيرادات
    const labels = [];
    const data = [];
    const baseRevenue = 8000;
    
    for (let i = 1; i <= 30; i++) {
      labels.push(`Day ${i}`);
      data.push(baseRevenue + Math.random() * 2000 + i * 50); // اتجاه تصاعدي مع تذبذب
    }
    
    return {
      labels,
      datasets: [
        {
          data,
          color: (opacity = 1) => `rgba(255, 193, 7, ${opacity})`,
          strokeWidth: 2,
        },
      ],
    };
  }

  private generateBookingForecast(period: string): ChartData {
    // محاكاة تنبؤ الحجوزات
    const labels = [];
    const data = [];
    const baseBookings = 35;
    
    for (let i = 1; i <= 30; i++) {
      labels.push(`Day ${i}`);
      data.push(baseBookings + Math.random() * 15 + i * 0.5); // اتجاه تصاعدي مع تذبذب
    }
    
    return {
      labels,
      datasets: [
        {
          data,
          color: (opacity = 1) => `rgba(156, 39, 176, ${opacity})`,
          strokeWidth: 2,
        },
      ],
    };
  }

  private generateDemandForecast(period: string): ChartData {
    // محاكاة تنبؤ الطلب
    const labels = ['SUV', 'Sedan', 'Luxury', 'Economy', 'Sports'];
    const data = [45, 38, 25, 32, 18];
    
    return {
      labels,
      datasets: [
        {
          data,
          color: (opacity = 1) => `rgba(233, 30, 99, ${opacity})`,
        },
      ],
    };
  }
}

export default new SmartAnalyticsService();
```

## 🎯 **المرحلة الثانية: ميزات متقدمة**

### **2.1 نظام التنبيهات الذكية**
```typescript
// src/services/SmartAlertService.ts
import { AnalyticsInsight } from '../types/dashboard';

interface Alert {
  id: string;
  type: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  category: 'performance' | 'revenue' | 'customer' | 'system' | 'security';
  timestamp: Date;
  isRead: boolean;
  isDismissed: boolean;
  actions: AlertAction[];
  data: any;
}

interface AlertAction {
  id: string;
  label: string;
  type: 'primary' | 'secondary' | 'danger';
  action: () => void;
}

interface AlertRule {
  id: string;
  name: string;
  condition: (data: any) => boolean;
  severity: Alert['severity'];
  category: Alert['category'];
  message: string;
  actions: string[];
  enabled: boolean;
}

class SmartAlertService {
  private alerts: Alert[] = [];
  private rules: AlertRule[] = [];
  private subscribers: ((alert: Alert) => void)[] = [];

  constructor() {
    this.initializeDefaultRules();
  }

  private initializeDefaultRules() {
    this.rules = [
      {
        id: 'revenue-drop',
        name: 'انخفاض الإيرادات',
        condition: (data) => data.revenueChange < -0.1,
        severity: 'high',
        category: 'revenue',
        message: 'انخفاض في الإيرادات بنسبة {percentage}%',
        actions: ['مراجعة التسعير', 'تحليل المنافسة', 'تحسين التسويق'],
        enabled: true,
      },
      {
        id: 'low-satisfaction',
        name: 'انخفاض رضا العملاء',
        condition: (data) => data.customerSatisfaction < 80,
        severity: 'medium',
        category: 'customer',
        message: 'رضا العملاء منخفض ({score}%)',
        actions: ['تحسين الخدمة', 'تدريب الموظفين', 'إضافة ميزات'],
        enabled: true,
      },
      {
        id: 'high-cancellation',
        name: 'ارتفاع معدل الإلغاء',
        condition: (data) => data.cancellationRate > 0.15,
        severity: 'high',
        category: 'performance',
        message: 'معدل إلغاء الحجوزات مرتفع ({rate}%)',
        actions: ['تحسين عملية الحجز', 'عرض عروض خاصة', 'تحسين التواصل'],
        enabled: true,
      },
      {
        id: 'low-utilization',
        name: 'انخفاض استخدام السيارات',
        condition: (data) => data.utilizationRate < 0.6,
        severity: 'medium',
        category: 'performance',
        message: 'معدل استخدام السيارات منخفض ({rate}%)',
        actions: ['تحسين الجدولة', 'إضافة مواقع', 'عرض عروض'],
        enabled: true,
      },
      {
        id: 'system-error',
        name: 'خطأ في النظام',
        condition: (data) => data.systemErrors > 5,
        severity: 'critical',
        category: 'system',
        message: 'عدد كبير من الأخطاء في النظام ({count} أخطاء)',
        actions: ['فحص النظام', 'إعادة تشغيل الخدمات', 'تواصل مع الدعم'],
        enabled: true,
      },
    ];
  }

  async checkAlerts(data: any): Promise<Alert[]> {
    const newAlerts: Alert[] = [];

    for (const rule of this.rules) {
      if (rule.enabled && rule.condition(data)) {
        const alert = this.createAlert(rule, data);
        newAlerts.push(alert);
        this.alerts.push(alert);
        
        // إشعار المشتركين
        this.notifySubscribers(alert);
      }
    }

    return newAlerts;
  }

  private createAlert(rule: AlertRule, data: any): Alert {
    const alert: Alert = {
      id: `${rule.id}-${Date.now()}`,
      type: this.getAlertType(rule.severity),
      title: rule.name,
      message: this.formatMessage(rule.message, data),
      severity: rule.severity,
      category: rule.category,
      timestamp: new Date(),
      isRead: false,
      isDismissed: false,
      actions: this.createAlertActions(rule.actions),
      data,
    };

    return alert;
  }

  private getAlertType(severity: Alert['severity']): Alert['type'] {
    switch (severity) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'success';
      default:
        return 'info';
    }
  }

  private formatMessage(message: string, data: any): string {
    return message.replace(/\{(\w+)\}/g, (match, key) => {
      const value = data[key];
      if (typeof value === 'number') {
        return (value * 100).toFixed(1);
      }
      return value || match;
    });
  }

  private createAlertActions(actionLabels: string[]): AlertAction[] {
    return actionLabels.map((label, index) => ({
      id: `action-${index}`,
      label,
      type: index === 0 ? 'primary' : 'secondary',
      action: () => this.handleAlertAction(label),
    }));
  }

  private handleAlertAction(action: string) {
    console.log(`Executing action: ${action}`);
    // تنفيذ الإجراء المطلوب
  }

  subscribe(callback: (alert: Alert) => void): () => void {
    this.subscribers.push(callback);
    
    // إرجاع دالة لإلغاء الاشتراك
    return () => {
      const index = this.subscribers.indexOf(callback);
      if (index > -1) {
        this.subscribers.splice(index, 1);
      }
    };
  }

  private notifySubscribers(alert: Alert) {
    this.subscribers.forEach(callback => callback(alert));
  }

  getAlerts(filters?: {
    severity?: Alert['severity'];
    category?: Alert['category'];
    isRead?: boolean;
  }): Alert[] {
    let filteredAlerts = this.alerts;

    if (filters?.severity) {
      filteredAlerts = filteredAlerts.filter(alert => alert.severity === filters.severity);
    }

    if (filters?.category) {
      filteredAlerts = filteredAlerts.filter(alert => alert.category === filters.category);
    }

    if (filters?.isRead !== undefined) {
      filteredAlerts = filteredAlerts.filter(alert => alert.isRead === filters.isRead);
    }

    return filteredAlerts.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  markAsRead(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.isRead = true;
    }
  }

  dismissAlert(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.isDismissed = true;
    }
  }

  addRule(rule: AlertRule): void {
    this.rules.push(rule);
  }

  updateRule(ruleId: string, updates: Partial<AlertRule>): void {
    const rule = this.rules.find(r => r.id === ruleId);
    if (rule) {
      Object.assign(rule, updates);
    }
  }

  deleteRule(ruleId: string): void {
    this.rules = this.rules.filter(r => r.id !== ruleId);
  }

  getUnreadCount(): number {
    return this.alerts.filter(alert => !alert.isRead).length;
  }

  getCriticalCount(): number {
    return this.alerts.filter(alert => alert.severity === 'critical' && !alert.isDismissed).length;
  }
}

export default new SmartAlertService();
```

## 🚀 **خطة التنفيذ:**

### **المرحلة الأولى (شهر 1-2):**
1. تطوير لوحة التحكم الأساسية
2. إضافة الرسوم البيانية التفاعلية
3. تطوير نظام التحليلات

### **المرحلة الثانية (شهر 3-4):**
1. إضافة التنبيهات الذكية
2. تطوير التنبؤات المستقبلية
3. إضافة التحليلات المتقدمة

### **المرحلة الثالثة (شهر 5-6):**
1. تطوير لوحة التحكم المخصصة
2. إضافة التقارير التفصيلية
3. تطوير نظام المراقبة في الوقت الفعلي

---

**📊✨ هذه الخطة ستجعل لوحة التحكم الذكية في منصة Nas Laan AI Platform متقدمة وشاملة!** 🚗✨
