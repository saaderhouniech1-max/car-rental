'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { 
  AlertTriangle, Bell, CheckCircle, Clock, Filter, Search, 
  Plus, Eye, Trash2, Settings, RefreshCw, Zap, Shield,
  AlertCircle, Info, XCircle, Star, Pin, Archive, Send,
  Volume2, VolumeX, Smartphone, Monitor, Mail, MessageSquare
} from 'lucide-react';
import { apiClient } from '@/lib/api';

interface Alert {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'critical';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'active' | 'acknowledged' | 'resolved' | 'dismissed';
  category: 'system' | 'security' | 'performance' | 'business' | 'maintenance';
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
  source: string;
  metadata?: any;
  isPinned: boolean;
  isRead: boolean;
}

interface AlertRule {
  id: string;
  name: string;
  description: string;
  condition: string;
  action: string;
  isActive: boolean;
  category: string;
  priority: string;
  createdAt: string;
}

interface AlertTemplate {
  id: string;
  name: string;
  title: string;
  message: string;
  type: string;
  category: string;
  variables: string[];
  isActive: boolean;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [templates, setTemplates] = useState<AlertTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateAlert, setShowCreateAlert] = useState(false);
  const [showCreateRule, setShowCreateRule] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [filters, setFilters] = useState({
    status: 'all',
    type: 'all',
    priority: 'all',
    category: 'all',
    search: ''
  });

  useEffect(() => {
    loadAlertsData();
  }, []);

  const loadAlertsData = async () => {
    try {
      setIsLoading(true);
      
      // Mock alerts data
      const mockAlerts: Alert[] = [
        {
          id: 'alert-1',
          title: 'System Performance Degradation',
          message: 'CPU usage has exceeded 90% for the last 15 minutes. Consider scaling resources.',
          type: 'warning',
          priority: 'high',
          status: 'active',
          category: 'performance',
          createdAt: '2025-08-25T14:30:00Z',
          updatedAt: '2025-08-25T14:30:00Z',
          source: 'system-monitor',
          isPinned: false,
          isRead: false,
          metadata: { cpuUsage: 92, duration: '15m' }
        },
        {
          id: 'alert-2',
          title: 'Security Breach Attempt',
          message: 'Multiple failed login attempts detected from IP 203.45.67.89',
          type: 'critical',
          priority: 'urgent',
          status: 'acknowledged',
          category: 'security',
          createdAt: '2025-08-25T13:45:00Z',
          updatedAt: '2025-08-25T14:00:00Z',
          source: 'security-monitor',
          isPinned: true,
          isRead: true,
          metadata: { ipAddress: '203.45.67.89', attempts: 15 }
        },
        {
          id: 'alert-3',
          title: 'Database Backup Completed',
          message: 'Daily database backup completed successfully at 02:00 AM',
          type: 'success',
          priority: 'low',
          status: 'resolved',
          category: 'system',
          createdAt: '2025-08-25T02:00:00Z',
          updatedAt: '2025-08-25T02:05:00Z',
          source: 'backup-service',
          isPinned: false,
          isRead: true,
          metadata: { backupSize: '2.5GB', duration: '5m' }
        },
        {
          id: 'alert-4',
          title: 'Low Disk Space',
          message: 'Server disk space is running low. Only 5GB remaining.',
          type: 'error',
          priority: 'high',
          status: 'active',
          category: 'system',
          createdAt: '2025-08-25T12:15:00Z',
          updatedAt: '2025-08-25T12:15:00Z',
          source: 'disk-monitor',
          isPinned: false,
          isRead: false,
          metadata: { freeSpace: '5GB', totalSpace: '500GB' }
        },
        {
          id: 'alert-5',
          title: 'Scheduled Maintenance',
          message: 'System maintenance scheduled for tonight at 11:00 PM. Expected downtime: 30 minutes.',
          type: 'info',
          priority: 'medium',
          status: 'active',
          category: 'maintenance',
          createdAt: '2025-08-25T10:00:00Z',
          updatedAt: '2025-08-25T10:00:00Z',
          expiresAt: '2025-08-25T23:30:00Z',
          source: 'maintenance-scheduler',
          isPinned: true,
          isRead: false,
          metadata: { scheduledTime: '23:00', duration: '30m' }
        }
      ];

      // Mock alert rules
      const mockRules: AlertRule[] = [
        {
          id: 'rule-1',
          name: 'High CPU Usage',
          description: 'Alert when CPU usage exceeds 90% for more than 10 minutes',
          condition: 'cpu_usage > 90 AND duration > 10m',
          action: 'send_email, create_alert',
          isActive: true,
          category: 'performance',
          priority: 'high',
          createdAt: '2025-08-20T10:00:00Z'
        },
        {
          id: 'rule-2',
          name: 'Failed Login Attempts',
          description: 'Alert when more than 10 failed login attempts detected from same IP',
          condition: 'failed_logins > 10 AND time_window < 5m',
          action: 'block_ip, send_alert',
          isActive: true,
          category: 'security',
          priority: 'urgent',
          createdAt: '2025-08-18T14:30:00Z'
        },
        {
          id: 'rule-3',
          name: 'Low Disk Space',
          description: 'Alert when disk space falls below 10%',
          condition: 'free_disk_space < 10%',
          action: 'create_alert, send_notification',
          isActive: true,
          category: 'system',
          priority: 'high',
          createdAt: '2025-08-15T09:15:00Z'
        }
      ];

      // Mock alert templates
      const mockTemplates: AlertTemplate[] = [
        {
          id: 'template-1',
          name: 'Performance Alert',
          title: 'Performance Issue Detected',
          message: 'System performance has degraded. {{metric}} is at {{value}}.',
          type: 'warning',
          category: 'performance',
          variables: ['metric', 'value', 'threshold'],
          isActive: true
        },
        {
          id: 'template-2',
          name: 'Security Alert',
          title: 'Security Breach Attempt',
          message: 'Security breach attempt detected from {{ip_address}}. {{attempts}} failed attempts.',
          type: 'critical',
          category: 'security',
          variables: ['ip_address', 'attempts', 'location'],
          isActive: true
        },
        {
          id: 'template-3',
          name: 'Maintenance Notice',
          title: 'Scheduled Maintenance',
          message: 'Scheduled maintenance will occur on {{date}} at {{time}}. Expected downtime: {{duration}}.',
          type: 'info',
          category: 'maintenance',
          variables: ['date', 'time', 'duration'],
          isActive: true
        }
      ];

      setAlerts(mockAlerts);
      setRules(mockRules);
      setTemplates(mockTemplates);
    } catch (error) {
      console.error('Failed to load alerts data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const acknowledgeAlert = async (alertId: string) => {
    try {
      setAlerts(prev => 
        prev.map(alert => 
          alert.id === alertId 
            ? { ...alert, status: 'acknowledged', updatedAt: new Date().toISOString() }
            : alert
        )
      );
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  const resolveAlert = async (alertId: string) => {
    try {
      setAlerts(prev => 
        prev.map(alert => 
          alert.id === alertId 
            ? { ...alert, status: 'resolved', updatedAt: new Date().toISOString() }
            : alert
        )
      );
    } catch (error) {
      console.error('Failed to resolve alert:', error);
    }
  };

  const dismissAlert = async (alertId: string) => {
    try {
      setAlerts(prev => 
        prev.map(alert => 
          alert.id === alertId 
            ? { ...alert, status: 'dismissed', updatedAt: new Date().toISOString() }
            : alert
        )
      );
    } catch (error) {
      console.error('Failed to dismiss alert:', error);
    }
  };

  const togglePinAlert = async (alertId: string) => {
    try {
      setAlerts(prev => 
        prev.map(alert => 
          alert.id === alertId 
            ? { ...alert, isPinned: !alert.isPinned }
            : alert
        )
      );
    } catch (error) {
      console.error('Failed to toggle pin alert:', error);
    }
  };

  const markAsRead = async (alertId: string) => {
    try {
      setAlerts(prev => 
        prev.map(alert => 
          alert.id === alertId 
            ? { ...alert, isRead: true }
            : alert
        )
      );
    } catch (error) {
      console.error('Failed to mark alert as read:', error);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'info': return Info;
      case 'success': return CheckCircle;
      case 'warning': return AlertTriangle;
      case 'error': return XCircle;
      case 'critical': return AlertCircle;
      default: return Bell;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'info': return 'text-blue-600 bg-blue-100';
      case 'success': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      case 'critical': return 'text-red-800 bg-red-200';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-blue-600 bg-blue-100';
      case 'acknowledged': return 'text-yellow-600 bg-yellow-100';
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'dismissed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const filteredAlerts = alerts.filter(alert => {
    if (filters.status !== 'all' && alert.status !== filters.status) return false;
    if (filters.type !== 'all' && alert.type !== filters.type) return false;
    if (filters.priority !== 'all' && alert.priority !== filters.priority) return false;
    if (filters.category !== 'all' && alert.category !== filters.category) return false;
    if (filters.search && !alert.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading alerts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Alerts & Notifications</h1>
            <p className="text-gray-600 mt-1">Manage system alerts and notification rules</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={loadAlertsData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => setShowCreateAlert(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Alert
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {alerts.filter(a => a.status === 'active').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Requires attention
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {alerts.filter(a => a.type === 'critical' && a.status === 'active').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Immediate action required
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alert Rules</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{rules.length}</div>
              <p className="text-xs text-muted-foreground">
                <span className="text-green-600">{rules.filter(r => r.isActive).length}</span> active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Response Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2.1m</div>
              <p className="text-xs text-muted-foreground">
                Average response time
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select 
                  value={filters.status} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="acknowledged">Acknowledged</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="dismissed">Dismissed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Type</Label>
                <Select 
                  value={filters.type} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="info">Info</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="warning">Warning</SelectItem>
                    <SelectItem value="error">Error</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select 
                  value={filters.priority} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, priority: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Category</Label>
                <Select 
                  value={filters.category} 
                  onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="security">Security</SelectItem>
                    <SelectItem value="performance">Performance</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Search</Label>
                <Input
                  placeholder="Search alerts..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <Tabs defaultValue="alerts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="rules">Rules</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="alerts" className="space-y-6">
            <div className="space-y-4">
              {filteredAlerts.map((alert) => {
                const Icon = getTypeIcon(alert.type);
                return (
                  <Card key={alert.id} className={alert.isPinned ? 'border-2 border-yellow-300' : ''}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Icon className="h-5 w-5 text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h3 className="font-medium">{alert.title}</h3>
                              {alert.isPinned && <Pin className="h-4 w-4 text-yellow-600" />}
                              {!alert.isRead && (
                                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-3">{alert.message}</p>
                            <div className="flex items-center space-x-2 mb-2">
                              <Badge className={getTypeColor(alert.type)}>
                                {alert.type}
                              </Badge>
                              <Badge className={getPriorityColor(alert.priority)}>
                                {alert.priority}
                              </Badge>
                              <Badge className={getStatusColor(alert.status)}>
                                {alert.status}
                              </Badge>
                              <span className="text-xs text-gray-500">
                                {formatDate(alert.createdAt)}
                              </span>
                            </div>
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <span>Source: {alert.source}</span>
                              <span>Category: {alert.category}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {!alert.isRead && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => markAsRead(alert.id)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Mark Read
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => togglePinAlert(alert.id)}
                          >
                            <Pin className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedAlert(alert)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {alert.status === 'active' && (
                            <>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => acknowledgeAlert(alert.id)}
                              >
                                Acknowledge
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => resolveAlert(alert.id)}
                              >
                                Resolve
                              </Button>
                            </>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => dismissAlert(alert.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="rules" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Alert Rules</h3>
              <Button onClick={() => setShowCreateRule(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Rule
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rules.map((rule) => (
                <Card key={rule.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{rule.name}</CardTitle>
                      <Switch checked={rule.isActive} />
                    </div>
                    <CardDescription>{rule.category} • {rule.priority}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm font-medium">Description</Label>
                        <p className="text-sm text-gray-600 mt-1">{rule.description}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Condition</Label>
                        <p className="text-sm text-gray-600 mt-1 font-mono">{rule.condition}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Action</Label>
                        <p className="text-sm text-gray-600 mt-1">{rule.action}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="templates" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template) => (
                <Card key={template.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <Switch checked={template.isActive} />
                    </div>
                    <CardDescription>{template.category} • {template.type}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm font-medium">Title</Label>
                        <p className="text-sm text-gray-600 mt-1">{template.title}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Message</Label>
                        <p className="text-sm text-gray-600 mt-1">{template.message}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium">Variables</Label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {template.variables.map((variable) => (
                            <Badge key={variable} variant="secondary" className="text-xs">
                              {variable}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Alert Details Dialog */}
        <Dialog open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Alert Details</DialogTitle>
            </DialogHeader>
            {selectedAlert && (
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Title</Label>
                  <p className="text-sm text-gray-600 mt-1">{selectedAlert.title}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Message</Label>
                  <p className="text-sm text-gray-600 mt-1">{selectedAlert.message}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Type</Label>
                    <p className="text-sm text-gray-600 mt-1">{selectedAlert.type}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Priority</Label>
                    <p className="text-sm text-gray-600 mt-1">{selectedAlert.priority}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Status</Label>
                    <p className="text-sm text-gray-600 mt-1">{selectedAlert.status}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Category</Label>
                    <p className="text-sm text-gray-600 mt-1">{selectedAlert.category}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Created</Label>
                    <p className="text-sm text-gray-600 mt-1">{formatDate(selectedAlert.createdAt)}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Updated</Label>
                    <p className="text-sm text-gray-600 mt-1">{formatDate(selectedAlert.updatedAt)}</p>
                  </div>
                </div>
                {selectedAlert.metadata && (
                  <div>
                    <Label className="text-sm font-medium">Metadata</Label>
                    <pre className="text-sm text-gray-600 mt-1 bg-gray-50 p-2 rounded">
                      {JSON.stringify(selectedAlert.metadata, null, 2)}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
