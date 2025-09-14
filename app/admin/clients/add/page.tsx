'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { 
  Users, Mail, Phone, MapPin, Calendar, CreditCard, Star,
  Building2, User, IdCard, Globe, Save, ArrowLeft, CheckCircle,
  AlertTriangle, Car, DollarSign, Clock, Shield
} from 'lucide-react';
import Link from 'next/link';

interface ClientFormData {
  // Personal Information
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  dateOfBirth: string;
  nationality: string;
  
  // Address Information
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  
  // Driver Information
  drivingLicenseNumber: string;
  licenseIssueDate: string;
  licenseExpiryDate: string;
  licenseCountry: string;
  drivingExperience: string;
  
  // Company Information (for corporate clients)
  isCompany: boolean;
  companyName: string;
  companyVat: string;
  companyAddress: string;
  
  // Preferences
  preferredCarType: string[];
  preferredFuelType: string;
  preferredTransmission: string;
  maxBudget: string;
  
  // Additional Information
  emergencyContactName: string;
  emergencyContactPhone: string;
  specialRequirements: string;
  marketingConsent: boolean;
  notes: string;
}

export default function AddClientPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<ClientFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    dateOfBirth: '',
    nationality: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'Morocco',
    drivingLicenseNumber: '',
    licenseIssueDate: '',
    licenseExpiryDate: '',
    licenseCountry: 'Morocco',
    drivingExperience: '',
    isCompany: false,
    companyName: '',
    companyVat: '',
    companyAddress: '',
    preferredCarType: [],
    preferredFuelType: '',
    preferredTransmission: '',
    maxBudget: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    specialRequirements: '',
    marketingConsent: false,
    notes: ''
  });

  const handleInputChange = (field: keyof ClientFormData, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCarTypeToggle = (carType: string) => {
    setFormData(prev => ({
      ...prev,
      preferredCarType: prev.preferredCarType.includes(carType)
        ? prev.preferredCarType.filter(type => type !== carType)
        : [...prev.preferredCarType, carType]
    }));
  };

  const validateForm = () => {
    const required = ['firstName', 'lastName', 'email', 'phoneNumber', 'address', 'city'];
    return required.every(field => formData[field as keyof ClientFormData]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (result.success) {
        alert('Client ajouté avec succès!');
        router.push('/admin/clients');
      } else {
        alert(result.error || 'Erreur lors de l\'ajout du client');
      }
      
    } catch (error) {
      console.error('Error adding client:', error);
      alert('Erreur lors de l\'ajout du client. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const carTypes = [
    'Économique', 'Compact', 'Berline', 'SUV', 'Luxe', 'Électrique', 'Hybride', 'Van', 'Cabriolet'
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/admin/clients">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Retour
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Ajouter un Client</h1>
              <p className="text-gray-600">Créer un nouveau profil client avec toutes les informations nécessaires</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Users className="h-8 w-8 text-blue-600" />
            <Badge variant="outline" className="text-blue-600 border-blue-200">
              Nouveau Client
            </Badge>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5 text-blue-600" />
                <span>Informations Personnelles</span>
              </CardTitle>
              <CardDescription>
                Informations de base du client
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Prénom *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="Ahmed"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Nom *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Ben Ali"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="ahmed@example.com"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Téléphone *</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="phoneNumber"
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                      placeholder="+212 6 12 34 56 78"
                      className="pl-10"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date de Naissance</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="dateOfBirth"
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nationality">Nationalité</Label>
                  <Select value={formData.nationality} onValueChange={(value) => handleInputChange('nationality', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner la nationalité" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Morocco">Marocaine</SelectItem>
                      <SelectItem value="France">Française</SelectItem>
                      <SelectItem value="Algeria">Algérienne</SelectItem>
                      <SelectItem value="Tunisia">Tunisienne</SelectItem>
                      <SelectItem value="Spain">Espagnole</SelectItem>
                      <SelectItem value="Other">Autre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Address Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-green-600" />
                <span>Adresse</span>
              </CardTitle>
              <CardDescription>
                Informations de domicile du client
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address">Adresse *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="123 Rue Mohammed V"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">Ville *</Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    placeholder="Casablanca"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">Région</Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    placeholder="Grand Casablanca"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="postalCode">Code Postal</Label>
                  <Input
                    id="postalCode"
                    value={formData.postalCode}
                    onChange={(e) => handleInputChange('postalCode', e.target.value)}
                    placeholder="20000"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="country">Pays</Label>
                <Select value={formData.country} onValueChange={(value) => handleInputChange('country', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner le pays" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Morocco">Maroc</SelectItem>
                    <SelectItem value="France">France</SelectItem>
                    <SelectItem value="Algeria">Algérie</SelectItem>
                    <SelectItem value="Tunisia">Tunisie</SelectItem>
                    <SelectItem value="Spain">Espagne</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Driver Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <IdCard className="h-5 w-5 text-purple-600" />
                <span>Permis de Conduire</span>
              </CardTitle>
              <CardDescription>
                Informations sur le permis de conduire
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="drivingLicenseNumber">Numéro de Permis</Label>
                  <Input
                    id="drivingLicenseNumber"
                    value={formData.drivingLicenseNumber}
                    onChange={(e) => handleInputChange('drivingLicenseNumber', e.target.value)}
                    placeholder="A123456789"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="licenseCountry">Pays d'Émission</Label>
                  <Select value={formData.licenseCountry} onValueChange={(value) => handleInputChange('licenseCountry', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pays du permis" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Morocco">Maroc</SelectItem>
                      <SelectItem value="France">France</SelectItem>
                      <SelectItem value="Algeria">Algérie</SelectItem>
                      <SelectItem value="Tunisia">Tunisie</SelectItem>
                      <SelectItem value="Spain">Espagne</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="licenseIssueDate">Date d'Émission</Label>
                  <Input
                    id="licenseIssueDate"
                    type="date"
                    value={formData.licenseIssueDate}
                    onChange={(e) => handleInputChange('licenseIssueDate', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="licenseExpiryDate">Date d'Expiration</Label>
                  <Input
                    id="licenseExpiryDate"
                    type="date"
                    value={formData.licenseExpiryDate}
                    onChange={(e) => handleInputChange('licenseExpiryDate', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="drivingExperience">Expérience (années)</Label>
                  <Select value={formData.drivingExperience} onValueChange={(value) => handleInputChange('drivingExperience', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Années" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0-1">0-1 an</SelectItem>
                      <SelectItem value="1-3">1-3 ans</SelectItem>
                      <SelectItem value="3-5">3-5 ans</SelectItem>
                      <SelectItem value="5-10">5-10 ans</SelectItem>
                      <SelectItem value="10+">Plus de 10 ans</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Company Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Building2 className="h-5 w-5 text-orange-600" />
                <span>Informations Entreprise (Optionnel)</span>
              </CardTitle>
              <CardDescription>
                Pour les clients entreprises
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isCompany"
                  checked={formData.isCompany}
                  onCheckedChange={(checked) => handleInputChange('isCompany', checked === true)}
                />
                <Label htmlFor="isCompany">Client Entreprise</Label>
              </div>

              {formData.isCompany && (
                <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Nom de l'Entreprise</Label>
                    <Input
                      id="companyName"
                      value={formData.companyName}
                      onChange={(e) => handleInputChange('companyName', e.target.value)}
                      placeholder="SARL Transport Maroc"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="companyVat">Numéro TVA</Label>
                      <Input
                        id="companyVat"
                        value={formData.companyVat}
                        onChange={(e) => handleInputChange('companyVat', e.target.value)}
                        placeholder="FR12345678901"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="companyAddress">Adresse Entreprise</Label>
                      <Input
                        id="companyAddress"
                        value={formData.companyAddress}
                        onChange={(e) => handleInputChange('companyAddress', e.target.value)}
                        placeholder="Zone industrielle Sidi Bernoussi"
                      />
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Car className="h-5 w-5 text-blue-600" />
                <span>Préférences de Location</span>
              </CardTitle>
              <CardDescription>
                Préférences du client pour les véhicules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Types de Véhicules Préférés</Label>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                  {carTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleCarTypeToggle(type)}
                      className={`p-2 text-sm rounded-lg border transition-colors ${
                        formData.preferredCarType.includes(type)
                          ? 'bg-blue-100 border-blue-300 text-blue-700'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="preferredFuelType">Type de Carburant</Label>
                  <Select value={formData.preferredFuelType} onValueChange={(value) => handleInputChange('preferredFuelType', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Carburant" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="essence">Essence</SelectItem>
                      <SelectItem value="diesel">Diesel</SelectItem>
                      <SelectItem value="hybride">Hybride</SelectItem>
                      <SelectItem value="electrique">Électrique</SelectItem>
                      <SelectItem value="gpl">GPL</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="preferredTransmission">Transmission</Label>
                  <Select value={formData.preferredTransmission} onValueChange={(value) => handleInputChange('preferredTransmission', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Transmission" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manuelle">Manuelle</SelectItem>
                      <SelectItem value="automatique">Automatique</SelectItem>
                      <SelectItem value="aucune">Aucune préférence</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxBudget">Budget Maximum (MAD/jour)</Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="maxBudget"
                      type="number"
                      value={formData.maxBudget}
                      onChange={(e) => handleInputChange('maxBudget', e.target.value)}
                      placeholder="500"
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contact & Additional Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-red-600" />
                <span>Contact d'Urgence & Notes</span>
              </CardTitle>
              <CardDescription>
                Informations complémentaires
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactName">Nom Contact d'Urgence</Label>
                  <Input
                    id="emergencyContactName"
                    value={formData.emergencyContactName}
                    onChange={(e) => handleInputChange('emergencyContactName', e.target.value)}
                    placeholder="Fatima Ben Ali"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactPhone">Téléphone Contact d'Urgence</Label>
                  <Input
                    id="emergencyContactPhone"
                    type="tel"
                    value={formData.emergencyContactPhone}
                    onChange={(e) => handleInputChange('emergencyContactPhone', e.target.value)}
                    placeholder="+212 6 12 34 56 79"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="specialRequirements">Exigences Spéciales</Label>
                <Textarea
                  id="specialRequirements"
                  value={formData.specialRequirements}
                  onChange={(e) => handleInputChange('specialRequirements', e.target.value)}
                  placeholder="Siège enfant, GPS, assurance tous risques..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes Additionnelles</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Notes internes sur le client..."
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="marketingConsent"
                  checked={formData.marketingConsent}
                  onCheckedChange={(checked) => handleInputChange('marketingConsent', checked === true)}
                />
                <Label htmlFor="marketingConsent" className="text-sm">
                  Le client consent à recevoir des communications marketing
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Submit Buttons */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex justify-end space-x-4">
                <Link href="/admin/clients">
                  <Button variant="outline" type="button">
                    Annuler
                  </Button>
                </Link>
                <Button
                  type="submit"
                  disabled={isLoading || !validateForm()}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                >
                  {isLoading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Ajout en cours...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Save className="h-4 w-4" />
                      <span>Ajouter le Client</span>
                    </div>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}