'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Car, Download, Database, CheckCircle, AlertTriangle, 
  BarChart3, TrendingUp, Package, Zap, Eye, Upload
} from 'lucide-react';
import Link from 'next/link';

interface ImportStats {
  totalCars: number;
  brandsCount: number;
  brands: string[];
  carTypes: string[];
  sampleCars: Array<{
    brand: string;
    model: string;
    year: number;
    type: string;
    dailyRate: number;
    color: string;
  }>;
}

interface DatabaseStats {
  currentCarsCount: number;
  availableForImport: number;
  totalAfterImport: number;
  currentBrands: string[];
  availableBrands: string[];
}

interface ImportResult {
  total: number;
  success: number;
  failed: number;
  errors: string[];
}

export default function CarFleetImportPage() {
  const [importStats, setImportStats] = useState<ImportStats | null>(null);
  const [databaseStats, setDatabaseStats] = useState<DatabaseStats | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<'preview' | 'importing' | 'completed'>('preview');
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    loadDatabaseStats();
  }, []);

  const loadDatabaseStats = async () => {
    try {
      const response = await fetch('/api/cars/admin/bulk');
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setDatabaseStats(data.data);
        }
      }
    } catch (error) {
      console.error('Failed to load database stats:', error);
    }
  };

  const loadImportPreview = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/cars/admin/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ action: 'preview' }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setImportStats(data.data);
          setShowPreview(true);
        }
      }
    } catch (error) {
      console.error('Failed to load import preview:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const executeImport = async () => {
    setIsLoading(true);
    setCurrentStep('importing');
    
    try {
      const response = await fetch('/api/cars/admin/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          action: 'import', 
          confirm: true 
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setImportResult(data.data);
          setCurrentStep('completed');
          await loadDatabaseStats(); // Refresh stats after import
        }
      }
    } catch (error) {
      console.error('Failed to execute import:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const successRate = importResult ? (importResult.success / importResult.total) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/admin/cars">
              <Button variant="outline" size="sm">
                ← Retour aux voitures
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
                <Car className="h-8 w-8 text-blue-600" />
                <span>Import de Flotte Automobile</span>
              </h1>
              <p className="text-gray-600">Ajouter un maximum de voitures à la plateforme</p>
            </div>
          </div>
          <Badge variant="outline" className="text-blue-600 border-blue-200">
            Administration
          </Badge>
        </div>

        {/* Current Database Stats */}
        {databaseStats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Voitures Actuelles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">{databaseStats.currentCarsCount}</div>
                <p className="text-xs text-gray-500">Dans la base de données</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Disponibles à Importer</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{databaseStats.availableForImport}</div>
                <p className="text-xs text-gray-500">Nouvelles voitures</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Après Import</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">{databaseStats.totalAfterImport}</div>
                <p className="text-xs text-gray-500">Voitures totales</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Marques Actuelles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">{databaseStats.currentBrands.length}</div>
                <p className="text-xs text-gray-500">Marques disponibles</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Import Process */}
        {currentStep === 'preview' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5 text-blue-600" />
                <span>Préparation de l'Import</span>
              </CardTitle>
              <CardDescription>
                Prévisualiser et lancer l'import de la flotte automobile complète
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-4">
                <Button 
                  onClick={loadImportPreview}
                  disabled={isLoading}
                  variant="outline"
                  className="flex items-center space-x-2"
                >
                  <Eye className="h-4 w-4" />
                  <span>{isLoading ? 'Chargement...' : 'Prévisualiser l\'Import'}</span>
                </Button>

                {showPreview && importStats && (
                  <Button 
                    onClick={executeImport}
                    disabled={isLoading}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 flex items-center space-x-2"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Lancer l'Import Complet</span>
                  </Button>
                )}
              </div>

              {showPreview && importStats && (
                <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-blue-900">Aperçu de l'Import</h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">{importStats.totalCars}</div>
                      <p className="text-sm text-gray-600">Voitures à importer</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{importStats.brandsCount}</div>
                      <p className="text-sm text-gray-600">Marques différentes</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">{importStats.carTypes.length}</div>
                      <p className="text-sm text-gray-600">Types de véhicules</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">2020-2024</div>
                      <p className="text-sm text-gray-600">Années modèles</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Types de Véhicules:</h4>
                    <div className="flex flex-wrap gap-2">
                      {importStats.carTypes.map(type => (
                        <Badge key={type} variant="secondary">{type}</Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-700 mb-2">Exemples de Voitures:</h4>
                    <div className="space-y-2">
                      {importStats.sampleCars.map((car, index) => (
                        <div key={index} className="flex justify-between items-center p-2 bg-white rounded border">
                          <span className="font-medium">{car.year} {car.brand} {car.model}</span>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline">{car.type}</Badge>
                            <Badge variant="secondary">{car.color}</Badge>
                            <span className="text-sm font-medium text-green-600">{car.dailyRate} MAD/jour</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Import Progress */}
        {currentStep === 'importing' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-yellow-500 animate-pulse" />
                <span>Import en Cours...</span>
              </CardTitle>
              <CardDescription>
                Ajout de toutes les voitures à la base de données
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progression</span>
                  <span>En cours...</span>
                </div>
                <Progress value={50} className="w-full" />
              </div>
              
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  L'import est en cours. Cette opération peut prendre quelques minutes. 
                  Ne fermez pas cette page pendant le processus.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        )}

        {/* Import Results */}
        {currentStep === 'completed' && importResult && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span>Import Terminé</span>
              </CardTitle>
              <CardDescription>
                Résultats de l'import de la flotte automobile
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Success Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-green-200 bg-green-50">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-600">{importResult.success}</div>
                      <p className="text-sm text-green-700">Voitures importées avec succès</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-red-200 bg-red-50">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-red-600">{importResult.failed}</div>
                      <p className="text-sm text-red-700">Échecs d'import</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-blue-200 bg-blue-50">
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-blue-600">{successRate.toFixed(1)}%</div>
                      <p className="text-sm text-blue-700">Taux de réussite</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progression complète</span>
                  <span>{importResult.success}/{importResult.total}</span>
                </div>
                <Progress value={successRate} className="w-full" />
              </div>

              {/* Errors */}
              {importResult.errors.length > 0 && (
                <div>
                  <h3 className="font-semibold text-red-700 mb-2">
                    Erreurs Rencontrées ({importResult.errors.length})
                  </h3>
                  <div className="max-h-40 overflow-y-auto space-y-1 p-3 bg-red-50 rounded border border-red-200">
                    {importResult.errors.slice(0, 20).map((error, index) => (
                      <p key={index} className="text-sm text-red-700">{error}</p>
                    ))}
                    {importResult.errors.length > 20 && (
                      <p className="text-sm text-red-600 font-medium">
                        ... et {importResult.errors.length - 20} autres erreurs
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex space-x-4">
                <Link href="/admin/cars">
                  <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    Voir Toutes les Voitures
                  </Button>
                </Link>
                
                <Button variant="outline" onClick={() => window.location.reload()}>
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Actualiser la Page
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Dataset Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-gray-600" />
              <span>Informations sur le Dataset</span>
            </CardTitle>
            <CardDescription>
              Détails sur la collection de voitures générée automatiquement
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Caractéristiques du Dataset:</h4>
                <ul className="space-y-1 text-sm text-gray-600">
                  <li>• Plus de 48 marques automobiles mondiales</li>
                  <li>• Modèles récents (2020-2024)</li>
                  <li>• Spécifications techniques détaillées</li>
                  <li>• Prix réalistes basés sur le marché</li>
                  <li>• Localisation au Maroc</li>
                  <li>• Équipements et fonctionnalités variés</li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-700 mb-2">Types de Véhicules:</h4>
                <div className="flex flex-wrap gap-2">
                  {['Sedan', 'SUV', 'Hatchback', 'Coupe', 'Convertible', 'Electric', 'Hybrid', 'Luxury', 'Sports', 'Supercar', 'Compact', 'Van', 'Pickup'].map(type => (
                    <Badge key={type} variant="outline" className="text-xs">{type}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}