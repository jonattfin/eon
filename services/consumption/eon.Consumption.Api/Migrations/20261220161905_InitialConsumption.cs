using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace eon.Consumption.Api.Migrations
{
    /// <inheritdoc />
    public partial class InitialConsumption : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "consumption_readings",
                columns: table => new
                {
                    PeriodId = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    ContractId = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    KilowattHours = table.Column<double>(type: "double precision", nullable: false),
                    Period = table.Column<string>(type: "character varying(7)", maxLength: 7, nullable: false),
                    ContractType = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    Unit = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_consumption_readings", x => x.PeriodId);
                });

            migrationBuilder.CreateIndex(
                name: "IX_consumption_readings_ContractId_Period",
                table: "consumption_readings",
                columns: new[] { "ContractId", "Period" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "consumption_readings");
        }
    }
}
