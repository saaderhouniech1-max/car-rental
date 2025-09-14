'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, 
  Download, 
  Plus, 
  Save, 
  Trash2, 
  Edit, 
  Eye,
  Database,
  FileText,
  Users,
  CreditCard,
  Gavel,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface Client {
  id: string;
  nom: string;
  email: string;
  telephone: string;
  adresse: string;
  type: 'particulier' | 'entreprise';
  statut: 'actif' | 'inactif';
}

interface Facture {
  id: string;
  num_facture: string;
  client_id: string;
  montant: number;
  date_emission: string;
  date_echeance: string;
  statut: 'en_attente' | 'payee' | 'en_retard';
  description: string;
}

interface Paiement {
  id: string;
  facture_id: string;
  montant: number;
  date_paiement: string;
  methode: 'carte' | 'especes' | 'virement' | 'cheque';
  statut: 'en_cours' | 'confirme' | 'annule';
  reference: string;
}

export default function RealDataManager() {
  const [clients, setClients] = useState<Client[]>([]);
  const [factures, setFactures] = useState<Facture[]>([]);
  const [paiements, setPaiements] = useState<Paiement[]>([]);
  const [activeTab, setActiveTab] = useState('clients');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Form states
  const [newClient, setNewClient] = useState<Partial<Client>>({});
  const [newFacture, setNewFacture] = useState<Partial<Facture>>({});
  const [newPaiement, setNewPaiement] = useState<Partial<Paiement>>({});

  useEffect(() => {
    loadRealData();
  }, []);

  const loadRealData = async () => {
    setIsLoading(true);
    try {
      // Load real data from database
      const response = await fetch('/api/real-data');
      if (response.ok) {
        const data = await response.json();
        setClients(data.clients || []);
        setFactures(data.factures || []);
        setPaiements(data.paiements || []);
      }
    } catch (error) {
      console.error('Error loading real data:', error);
      setMessage('خطأ في تحميل البيانات');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddClient = async () => {
    if (!newClient.nom || !newClient.email) {
      setMessage('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClient),
      });

      if (response.ok) {
        const client = await response.json();
        setClients([...clients, client]);
        setNewClient({});
        setMessage('تم إضافة العميل بنجاح');
      }
    } catch (error) {
      setMessage('خطأ في إضافة العميل');
    }
  };

  const handleAddFacture = async () => {
    if (!newFacture.client_id || !newFacture.montant) {
      setMessage('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    try {
      const response = await fetch('/api/factures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newFacture),
      });

      if (response.ok) {
        const facture = await response.json();
        setFactures([...factures, facture]);
        setNewFacture({});
        setMessage('تم إضافة الفاتورة بنجاح');
      }
    } catch (error) {
      setMessage('خطأ في إضافة الفاتورة');
    }
  };

  const handleAddPaiement = async () => {
    if (!newPaiement.facture_id || !newPaiement.montant) {
      setMessage('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    try {
      const response = await fetch('/api/paiements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPaiement),
      });

      if (response.ok) {
        const paiement = await response.json();
        setPaiements([...paiements, paiement]);
        setNewPaiement({});
        setMessage('تم إضافة المدفوع بنجاح');
      }
    } catch (error) {
      setMessage('خطأ في إضافة المدفوع');
    }
  };

  const handleImportData = async (file: File, type: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    try {
      const response = await fetch('/api/import-data', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        setMessage('تم استيراد البيانات بنجاح');
        loadRealData();
      }
    } catch (error) {
      setMessage('خطأ في استيراد البيانات');
    }
  };

  const handleExportData = async (type: string) => {
    try {
      const response = await fetch(`/api/export-data?type=${type}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${type}-export.xlsx`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      setMessage('خطأ في تصدير البيانات');
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-6 w-6" />
            نظام إدارة البيانات الحقيقية
          </CardTitle>
          <CardDescription>
            إدارة البيانات الحقيقية للعملاء والفواتير والمدفوعات
          </CardDescription>
        </CardHeader>
        <CardContent>
          {message && (
            <div className={`p-3 rounded-lg mb-4 ${
              message.includes('نجاح') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {message}
            </div>
          )}

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="clients" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                العملاء
              </TabsTrigger>
              <TabsTrigger value="factures" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                الفواتير
              </TabsTrigger>
              <TabsTrigger value="paiements" className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                المدفوعات
              </TabsTrigger>
              <TabsTrigger value="import" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                الاستيراد/التصدير
              </TabsTrigger>
            </TabsList>

            <TabsContent value="clients" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">إضافة عميل جديد</h3>
                  <div className="space-y-2">
                    <Label htmlFor="nom">الاسم</Label>
                    <Input
                      id="nom"
                      value={newClient.nom || ''}
                      onChange={(e) => setNewClient({...newClient, nom: e.target.value})}
                      placeholder="اسم العميل"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">البريد الإلكتروني</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newClient.email || ''}
                      onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                      placeholder="email@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="telephone">رقم الهاتف</Label>
                    <Input
                      id="telephone"
                      value={newClient.telephone || ''}
                      onChange={(e) => setNewClient({...newClient, telephone: e.target.value})}
                      placeholder="+212 6 12 34 56 78"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="adresse">العنوان</Label>
                    <Textarea
                      id="adresse"
                      value={newClient.adresse || ''}
                      onChange={(e) => setNewClient({...newClient, adresse: e.target.value})}
                      placeholder="عنوان العميل"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="type">النوع</Label>
                      <Select value={newClient.type} onValueChange={(value) => setNewClient({...newClient, type: value as any})}>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر النوع" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="particulier">فرد</SelectItem>
                          <SelectItem value="entreprise">شركة</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="statut">الحالة</Label>
                      <Select value={newClient.statut} onValueChange={(value) => setNewClient({...newClient, statut: value as any})}>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر الحالة" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="actif">نشط</SelectItem>
                          <SelectItem value="inactif">غير نشط</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={handleAddClient} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    إضافة عميل
                  </Button>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">قائمة العملاء ({clients.length})</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {clients.map((client) => (
                      <Card key={client.id} className="p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium">{client.nom}</h4>
                            <p className="text-sm text-gray-600">{client.email}</p>
                            <p className="text-sm text-gray-600">{client.telephone}</p>
                          </div>
                          <div className="flex gap-1">
                            <Badge variant={client.type === 'entreprise' ? 'default' : 'secondary'}>
                              {client.type === 'entreprise' ? 'شركة' : 'فرد'}
                            </Badge>
                            <Badge variant={client.statut === 'actif' ? 'default' : 'destructive'}>
                              {client.statut === 'actif' ? 'نشط' : 'غير نشط'}
                            </Badge>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="factures" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">إضافة فاتورة جديدة</h3>
                  <div className="space-y-2">
                    <Label htmlFor="client_id">العميل</Label>
                    <Select value={newFacture.client_id} onValueChange={(value) => setNewFacture({...newFacture, client_id: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر العميل" />
                      </SelectTrigger>
                      <SelectContent>
                        {clients.map((client) => (
                          <SelectItem key={client.id} value={client.id}>
                            {client.nom}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="montant">المبلغ</Label>
                    <Input
                      id="montant"
                      type="number"
                      value={newFacture.montant || ''}
                      onChange={(e) => setNewFacture({...newFacture, montant: parseFloat(e.target.value)})}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="date_emission">تاريخ الإصدار</Label>
                      <Input
                        id="date_emission"
                        type="date"
                        value={newFacture.date_emission || ''}
                        onChange={(e) => setNewFacture({...newFacture, date_emission: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date_echeance">تاريخ الاستحقاق</Label>
                      <Input
                        id="date_echeance"
                        type="date"
                        value={newFacture.date_echeance || ''}
                        onChange={(e) => setNewFacture({...newFacture, date_echeance: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">الوصف</Label>
                    <Textarea
                      id="description"
                      value={newFacture.description || ''}
                      onChange={(e) => setNewFacture({...newFacture, description: e.target.value})}
                      placeholder="وصف الفاتورة"
                    />
                  </div>
                  <Button onClick={handleAddFacture} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    إضافة فاتورة
                  </Button>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">قائمة الفواتير ({factures.length})</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {factures.map((facture) => {
                      const client = clients.find(c => c.id === facture.client_id);
                      return (
                        <Card key={facture.id} className="p-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium">فاتورة #{facture.num_facture}</h4>
                              <p className="text-sm text-gray-600">{client?.nom}</p>
                              <p className="text-sm text-gray-600">{facture.montant} درهم</p>
                            </div>
                            <div className="flex gap-1">
                              <Badge variant={
                                facture.statut === 'payee' ? 'default' : 
                                facture.statut === 'en_retard' ? 'destructive' : 'secondary'
                              }>
                                {facture.statut === 'payee' ? 'مدفوعة' : 
                                 facture.statut === 'en_retard' ? 'متأخرة' : 'في الانتظار'}
                              </Badge>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="paiements" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">إضافة مدفوع جديد</h3>
                  <div className="space-y-2">
                    <Label htmlFor="facture_id">الفاتورة</Label>
                    <Select value={newPaiement.facture_id} onValueChange={(value) => setNewPaiement({...newPaiement, facture_id: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر الفاتورة" />
                      </SelectTrigger>
                      <SelectContent>
                        {factures.filter(f => f.statut !== 'payee').map((facture) => (
                          <SelectItem key={facture.id} value={facture.id}>
                            فاتورة #{facture.num_facture} - {facture.montant} درهم
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="montant">المبلغ</Label>
                    <Input
                      id="montant"
                      type="number"
                      value={newPaiement.montant || ''}
                      onChange={(e) => setNewPaiement({...newPaiement, montant: parseFloat(e.target.value)})}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2">
                      <Label htmlFor="date_paiement">تاريخ الدفع</Label>
                      <Input
                        id="date_paiement"
                        type="date"
                        value={newPaiement.date_paiement || ''}
                        onChange={(e) => setNewPaiement({...newPaiement, date_paiement: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="methode">طريقة الدفع</Label>
                      <Select value={newPaiement.methode} onValueChange={(value) => setNewPaiement({...newPaiement, methode: value as any})}>
                        <SelectTrigger>
                          <SelectValue placeholder="اختر الطريقة" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="carte">بطاقة</SelectItem>
                          <SelectItem value="especes">نقد</SelectItem>
                          <SelectItem value="virement">تحويل</SelectItem>
                          <SelectItem value="cheque">شيك</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reference">المرجع</Label>
                    <Input
                      id="reference"
                      value={newPaiement.reference || ''}
                      onChange={(e) => setNewPaiement({...newPaiement, reference: e.target.value})}
                      placeholder="رقم المرجع"
                    />
                  </div>
                  <Button onClick={handleAddPaiement} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    إضافة مدفوع
                  </Button>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">قائمة المدفوعات ({paiements.length})</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {paiements.map((paiement) => {
                      const facture = factures.find(f => f.id === paiement.facture_id);
                      return (
                        <Card key={paiement.id} className="p-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium">دفع #{paiement.reference}</h4>
                              <p className="text-sm text-gray-600">فاتورة #{facture?.num_facture}</p>
                              <p className="text-sm text-gray-600">{paiement.montant} درهم</p>
                            </div>
                            <div className="flex gap-1">
                              <Badge variant={
                                paiement.statut === 'confirme' ? 'default' : 
                                paiement.statut === 'annule' ? 'destructive' : 'secondary'
                              }>
                                {paiement.statut === 'confirme' ? 'مؤكد' : 
                                 paiement.statut === 'annule' ? 'ملغي' : 'في الانتظار'}
                              </Badge>
                              <Badge variant="outline">
                                {paiement.methode === 'carte' ? 'بطاقة' : 
                                 paiement.methode === 'especes' ? 'نقد' : 
                                 paiement.methode === 'virement' ? 'تحويل' : 'شيك'}
                              </Badge>
                            </div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="import" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Upload className="h-5 w-5" />
                      استيراد البيانات
                    </CardTitle>
                    <CardDescription>
                      استيراد البيانات من ملفات Excel أو CSV
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>استيراد العملاء</Label>
                      <Input
                        type="file"
                        accept=".xlsx,.csv"
                        onChange={(e) => e.target.files?.[0] && handleImportData(e.target.files[0], 'clients')}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>استيراد الفواتير</Label>
                      <Input
                        type="file"
                        accept=".xlsx,.csv"
                        onChange={(e) => e.target.files?.[0] && handleImportData(e.target.files[0], 'factures')}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>استيراد المدفوعات</Label>
                      <Input
                        type="file"
                        accept=".xlsx,.csv"
                        onChange={(e) => e.target.files?.[0] && handleImportData(e.target.files[0], 'paiements')}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Download className="h-5 w-5" />
                      تصدير البيانات
                    </CardTitle>
                    <CardDescription>
                      تصدير البيانات إلى ملفات Excel
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button 
                      onClick={() => handleExportData('clients')} 
                      variant="outline" 
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      تصدير العملاء
                    </Button>
                    <Button 
                      onClick={() => handleExportData('factures')} 
                      variant="outline" 
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      تصدير الفواتير
                    </Button>
                    <Button 
                      onClick={() => handleExportData('paiements')} 
                      variant="outline" 
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      تصدير المدفوعات
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>إحصائيات البيانات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{clients.length}</div>
                      <div className="text-sm text-blue-600">العملاء</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{factures.length}</div>
                      <div className="text-sm text-green-600">الفواتير</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">{paiements.length}</div>
                      <div className="text-sm text-purple-600">المدفوعات</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
