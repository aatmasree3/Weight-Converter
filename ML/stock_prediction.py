# stock_predict.py
import yfinance as yf
import numpy as np
import pandas as pd
from sklearn import preprocessing
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression

# 1) Download GOOG last 5 years and save CSV
df = yf.download("GOOG", period="5y")
df.to_csv("GOOG_5y.csv")
print("Saved GOOG_5y.csv — rows:", len(df))
print(df.head())

# 2) ML code (predict Close 5 days ahead)
forecast_col = 'Close'
forecast_out = 5
test_size = 0.2

def prepare_data(df, forecast_col, forecast_out, test_size):
    df2 = df[[forecast_col]].copy()
    df2['label'] = df2[forecast_col].shift(-forecast_out)
    X = np.array(df2[[forecast_col]])
    X = preprocessing.scale(X)
    X_lately = X[-forecast_out:]
    X = X[:-forecast_out]
    y = np.array(df2['label'].dropna())
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=test_size, random_state=0)
    return X_train, X_test, y_train, y_test, X_lately

X_train, X_test, y_train, y_test, X_lately = prepare_data(df, forecast_col, forecast_out, test_size)

model = LinearRegression()
model.fit(X_train, y_train)
score = model.score(X_test, y_test)
forecast = model.predict(X_lately)

print("Test Score:", score)
print("Next 5-Day Forecast:", forecast)
