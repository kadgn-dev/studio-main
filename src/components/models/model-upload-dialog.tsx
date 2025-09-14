"use client"

import React, { useState } from 'react';

import { 
  Upload, 
  File, 
  X, 
  Brain,
  Target,
  Database,
  BarChart3,
  Shield
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';


interface ModelUploadDialogProps {
  onUpload: (uploadData: any) => void;
  onCancel: () => void;
  onClose?: () => void;
  onSuccess?: () => void;
}

export default function ModelUploadDialog({ onUpload, onCancel }: ModelUploadDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'XGBoost',
    version: '1.0.0',
    description: '',
    algorithm: '',
    file: null as File | null
  });
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    
    try {
      // Simulate upload process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const uploadData = {
        ...formData,
        id: Date.now().toString(),
        status: 'validating',
        createdAt: new Date().toISOString(),
        fileSize: formData.file?.size || 0
      };
      
      onUpload(uploadData);
      console.log('Model uploaded:', uploadData);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate that it's a supported model file
      const supportedFormats = ['.pkl', '.joblib', '.onnx', '.h5'];
      const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      
      if (!supportedFormats.includes(fileExtension)) {
        alert(`Only ${supportedFormats.join(', ')} files are supported`);
        return;
      }
      
      // Auto-detect model type based on file extension
      let detectedType = formData.type;
      switch (fileExtension) {
        case '.pkl':
        case '.joblib':
          detectedType = 'XGBoost'; // Default for pickle files
          break;
        case '.onnx':
          detectedType = 'ONNX';
          break;
        case '.h5':
          detectedType = 'TensorFlow';
          break;
      }
      
      setFormData(prev => ({ 
        ...prev, 
        file,
        type: detectedType
      }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload New Model
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Model Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Model Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Model Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Vol75_ICT_Model_v2.1"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="type">Model Type</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="XGBoost">XGBoost (.pkl, .joblib)</SelectItem>
                      <SelectItem value="LightGBM">LightGBM (.pkl, .joblib)</SelectItem>
                      <SelectItem value="CatBoost">CatBoost (.pkl, .joblib)</SelectItem>
                      <SelectItem value="RandomForest">Random Forest (.pkl, .joblib)</SelectItem>
                      <SelectItem value="LogisticRegression">Logistic Regression (.pkl, .joblib)</SelectItem>
                      <SelectItem value="TensorFlow">TensorFlow (.h5)</SelectItem>
                      <SelectItem value="ONNX">ONNX (.onnx)</SelectItem>
                      <SelectItem value="Ensemble">Ensemble (.pkl, .joblib)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="version">Version</Label>
                  <Input
                    id="version"
                    value={formData.version}
                    onChange={(e) => setFormData(prev => ({ ...prev, version: e.target.value }))}
                    placeholder="e.g., 1.0.0"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="algorithm">Algorithm</Label>
                  <Input
                    id="algorithm"
                    value={formData.algorithm}
                    onChange={(e) => setFormData(prev => ({ ...prev, algorithm: e.target.value }))}
                    placeholder="e.g., Gradient Boosting"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the model's purpose, features, and performance characteristics..."
                  rows={3}
                />
              </div>
            </div>

            {/* File Upload */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <File className="h-5 w-5" />
                Model File
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="file">Upload Model File</Label>
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    id="file"
                    accept=".pkl,.joblib,.onnx,.h5"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="file" className="cursor-pointer">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Supports .pkl, .joblib, .onnx, .h5 formats
                    </p>
                  </label>
                </div>
                {formData.file && (
                  <div className="flex items-center gap-2 p-2 bg-muted rounded">
                    <File className="h-4 w-4" />
                    <span className="text-sm">{formData.file.name}</span>
                    <span className="text-xs text-muted-foreground">
                      ({(formData.file.size / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Upload Guidelines */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Upload Guidelines
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg bg-blue-50">
                  <div className="flex items-start gap-3">
                    <Target className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-blue-900">Model Requirements</p>
                      <p className="text-sm text-blue-700 mt-1">
                        Models should be trained on Volatility 75 Index data with proper validation.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 border rounded-lg bg-green-50">
                  <div className="flex items-start gap-3">
                    <BarChart3 className="h-5 w-5 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-green-900">Performance Standards</p>
                      <p className="text-sm text-green-700 mt-1">
                        Minimum accuracy of 70% and proper risk management features.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Supported Formats */}
              <div className="p-4 border rounded-lg bg-purple-50">
                <div className="flex items-start gap-3">
                  <Database className="h-5 w-5 text-purple-600 mt-0.5" />
                  <div>
                    <p className="font-medium text-purple-900">Supported Model Formats</p>
                    <div className="text-sm text-purple-700 mt-2 space-y-1">
                      <p><strong>.pkl / .joblib:</strong> Scikit-learn, XGBoost, LightGBM, CatBoost models</p>
                      <p><strong>.onnx:</strong> Open Neural Network Exchange format</p>
                      <p><strong>.h5:</strong> TensorFlow/Keras models</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="submit" disabled={uploading || !formData.name || !formData.file}>
                {uploading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Model
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}