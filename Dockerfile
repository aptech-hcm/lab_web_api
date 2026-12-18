# Stage 1: Build & Publish (dùng SDK đầy đủ)
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Copy file .csproj trước và restore để tận dụng Docker Layer Cache
COPY ["employee_management.csproj", "./"]
RUN dotnet restore "employee_management.csproj"

# Copy toàn bộ source code còn lại và publish bản Release
COPY . .
RUN dotnet publish "employee_management.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Stage 2: Runtime (chỉ dùng image ASP.NET runtime siêu nhẹ)
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

# Cổng mặc định của container .NET 8/9/10 khi chạy non-root là 8080
EXPOSE 8080
ENV ASPNETCORE_HTTP_PORTS=8080

# Copy kết quả đã publish từ stage build sang
COPY --from=build /app/publish .

# Chạy bằng user non-root có sẵn để tăng bảo mật
USER $APP_UID

ENTRYPOINT ["dotnet", "employee_management.dll"]