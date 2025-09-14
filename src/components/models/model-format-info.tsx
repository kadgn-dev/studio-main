"use client"

import React from 'react';

import { 
  File, 
  Database, 
  Zap, 
  Brain, 
  CheckCircle,
  Info
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ModelFormatInfo {
  format: 'pkl' | 'joblib' | 'onnx' | 'h5';
  description: string;
  supportedTypes: string[];
  maxSize: number; // in MB
  requirements: string[];
}

interface ModelFormatInfoProps {
  format: 'pkl' | 'joblib' | 'onnx' | 'h5';
}

const formatInfo: Record<string, ModelFormatInfo> = {
  pkl: {
    format: 'pkl',
    description: 'Python Pickle format - supports scikit-learn, XGBoost, LightGBM, CatBoost models',
    supportedTypes: ['XGBoost', 'LightGBM', 'CatBoost', 'RandomForest', 'LogisticRegression', 'Ensemble'],
    maxSize: 100,
    requirements: ['Python pickle module', 'Compatible model libraries']
  },
  joblib: {
    format: 'joblib',
    description: 'Joblib format - optimized for scikit-learn models with better compression',
    supportedTypes: ['XGBoost', 'LightGBM', 'CatBoost', 'RandomForest', 'LogisticRegression', 'Ensemble'],
    maxSize: 100,
    requirements: ['Joblib library', 'Compatible model libraries']
  },
  onnx: {
    format: 'onnx',
    description: 'Open Neural Network Exchange - cross-platform format for ML models',
    supportedTypes: ['ONNX', 'TensorFlow', 'PyTorch', 'Scikit-learn'],
    maxSize: 500,
    requirements: ['ONNX runtime', 'Model conversion tools']
  },
  h5: {
    format: 'h5',
    description: 'HDF5 format - used by TensorFlow/Keras models',
    supportedTypes: ['TensorFlow', 'Keras'],
    maxSize: 200,
    requirements: ['TensorFlow/Keras', 'HDF5 support']
  }
};

const getFormatIcon = (format: string) => {
  switch (format) {
    case 'pkl':
    case 'joblib':
      return <Brain className="h-5 w-5" />;
    case 'onnx':
      return <Zap className="h-5 w-5" />;
    case 'h5':
      return <Database className="h-5 w-5" />;
    default:
      return <File className="h-5 w-5" />;
  }
};

const getFormatColor = (format: string) => {
  switch (format) {
    case 'pkl':
      return 'bg-blue-100 text-blue-800';
    case 'joblib':
      return 'bg-green-100 text-green-800';
    case 'onnx':
      return 'bg-purple-100 text-purple-800';
    case 'h5':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const ModelFormatInfo: React.FC<ModelFormatInfoProps> = ({ format }) => {
  const info = formatInfo[format];
  
  if (!info) {
    return null;
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full ${getFormatColor(format)}`}>
            {getFormatIcon(format)}
          </div>
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              {format.toUpperCase()} Format
              <Badge variant="outline" className={getFormatColor(format)}>
                {format}
              </Badge>
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {info.description}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Supported Model Types */}
        <div>
          <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            Supported Model Types
          </h4>
          <div className="flex flex-wrap gap-2">
            {info.supportedTypes.map((type) => (
              <Badge key={type} variant="secondary" className="text-xs">
                {type}
              </Badge>
            ))}
          </div>
        </div>

        {/* File Size Limit */}
        <div>
          <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
            <File className="h-4 w-4 text-blue-600" />
            File Size Limit
          </h4>
          <p className="text-sm text-muted-foreground">
            Maximum file size: <span className="font-medium">{info.maxSize}MB</span>
          </p>
        </div>

        {/* Requirements */}
        <div>
          <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
            <Info className="h-4 w-4 text-orange-600" />
            Requirements
          </h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            {info.requirements.map((requirement, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-orange-600 mt-1">•</span>
                <span>{requirement}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default ModelFormatInfo;
