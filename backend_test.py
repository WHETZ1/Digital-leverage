import requests
import sys
import json
from datetime import datetime

class SmartEstimatorAPITester:
    def __init__(self, base_url="https://smart-estimator-2.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_task_ids = []
        self.created_swms_ids = []

    def run_test(self, name, method, endpoint, expected_status, data=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else f"{self.api_url}/"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test API health check"""
        success, response = self.run_test(
            "API Health Check",
            "GET",
            "",
            200
        )
        return success

    def test_create_task_low_complexity(self):
        """Test creating a task with low complexity"""
        task_data = {
            "name": "Basic Wiring Check",
            "materials": 50.0,
            "status": "Active",
            "complexity": "Low",
            "role": "Apprentice"
        }
        success, response = self.run_test(
            "Create Task (Low Complexity - Apprentice)",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        if success and 'id' in response:
            self.created_task_ids.append(response['id'])
            # Verify calculations: Low = 2h, Apprentice = $30/h, net = 60, total = (60+50)*1.1 = 121
            expected_hours = 2
            expected_net = 60.0
            expected_total = 121.0
            
            if (response.get('hours') == expected_hours and 
                response.get('net') == expected_net and 
                abs(response.get('total', 0) - expected_total) < 0.01):
                print(f"✅ Calculations correct: {expected_hours}h, ${expected_net} net, ${expected_total} total")
            else:
                print(f"❌ Calculation error: got {response.get('hours')}h, ${response.get('net')} net, ${response.get('total')} total")
                print(f"   Expected: {expected_hours}h, ${expected_net} net, ${expected_total} total")
        return success

    def test_create_task_medium_complexity(self):
        """Test creating a task with medium complexity"""
        task_data = {
            "name": "Switchboard Installation",
            "materials": 200.0,
            "status": "Active",
            "complexity": "Medium",
            "role": "Tradesman"
        }
        success, response = self.run_test(
            "Create Task (Medium Complexity - Tradesman)",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        if success and 'id' in response:
            self.created_task_ids.append(response['id'])
            # Verify calculations: Medium = 5h, Tradesman = $65/h, net = 325, total = (325+200)*1.1 = 577.5
            expected_hours = 5
            expected_net = 325.0
            expected_total = 577.5
            
            if (response.get('hours') == expected_hours and 
                response.get('net') == expected_net and 
                abs(response.get('total', 0) - expected_total) < 0.01):
                print(f"✅ Calculations correct: {expected_hours}h, ${expected_net} net, ${expected_total} total")
            else:
                print(f"❌ Calculation error: got {response.get('hours')}h, ${response.get('net')} net, ${response.get('total')} total")
        return success

    def test_create_task_high_complexity(self):
        """Test creating a task with high complexity"""
        task_data = {
            "name": "Complex Electrical Design",
            "materials": 500.0,
            "status": "Draft",
            "complexity": "High",
            "role": "Master"
        }
        success, response = self.run_test(
            "Create Task (High Complexity - Master)",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        if success and 'id' in response:
            self.created_task_ids.append(response['id'])
            # Verify calculations: High = 13h, Master = $110/h, net = 1430, total = (1430+500)*1.1 = 2123
            expected_hours = 13
            expected_net = 1430.0
            expected_total = 2123.0
            
            if (response.get('hours') == expected_hours and 
                response.get('net') == expected_net and 
                abs(response.get('total', 0) - expected_total) < 0.01):
                print(f"✅ Calculations correct: {expected_hours}h, ${expected_net} net, ${expected_total} total")
            else:
                print(f"❌ Calculation error: got {response.get('hours')}h, ${response.get('net')} net, ${response.get('total')} total")
        return success

    def test_get_all_tasks(self):
        """Test getting all tasks"""
        success, response = self.run_test(
            "Get All Tasks",
            "GET",
            "tasks",
            200
        )
        if success:
            print(f"✅ Retrieved {len(response)} tasks")
        return success

    def test_update_task_status(self):
        """Test updating task status"""
        if not self.created_task_ids:
            print("❌ No tasks available to update")
            return False
            
        task_id = self.created_task_ids[0]
        update_data = {"status": "Completed"}
        
        success, response = self.run_test(
            "Update Task Status",
            "PUT",
            f"tasks/{task_id}",
            200,
            data=update_data
        )
        if success and response.get('status') == 'Completed':
            print(f"✅ Status updated to Completed")
        return success

    def test_get_statistics(self):
        """Test getting statistics"""
        success, response = self.run_test(
            "Get Statistics",
            "GET",
            "stats",
            200
        )
        if success:
            print(f"✅ Stats: Gross=${response.get('total_gross', 0):.2f}, Hours={response.get('total_hours', 0)}, Materials=${response.get('total_materials', 0):.2f}, Tax=${response.get('total_tax', 0):.2f}")
        return success

    def test_delete_task(self):
        """Test deleting a task"""
        if not self.created_task_ids:
            print("❌ No tasks available to delete")
            return False
            
        task_id = self.created_task_ids[-1]  # Delete the last created task
        
        success, response = self.run_test(
            "Delete Task",
            "DELETE",
            f"tasks/{task_id}",
            200
        )
        if success:
            self.created_task_ids.remove(task_id)
            print(f"✅ Task {task_id} deleted successfully")
        return success

    def test_manual_hours_override(self):
        """Test manual hours override functionality"""
        task_data = {
            "name": "Custom Hours Task",
            "materials": 100.0,
            "status": "Active",
            "complexity": "Medium",  # Would normally be 5h
            "role": "Tradesman"
        }
        success, response = self.run_test(
            "Create Task for Hours Override",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        
        if success and 'id' in response:
            task_id = response['id']
            self.created_task_ids.append(task_id)
            
            # Now update with manual hours override
            update_data = {"hours": 8}  # Override from 5h to 8h
            success2, response2 = self.run_test(
                "Update Task with Manual Hours Override",
                "PUT",
                f"tasks/{task_id}",
                200,
                data=update_data
            )
            
            if success2:
                # Verify calculations: 8h * $65/h = $520 net, ($520+$100)*1.1 = $682 total
                expected_hours = 8
                expected_net = 520.0
                expected_total = 682.0
                
                if (response2.get('hours') == expected_hours and 
                    response2.get('net') == expected_net and 
                    abs(response2.get('total', 0) - expected_total) < 0.01):
                    print(f"✅ Manual hours override correct: {expected_hours}h, ${expected_net} net, ${expected_total} total")
                    return True
                else:
                    print(f"❌ Manual hours calculation error: got {response2.get('hours')}h, ${response2.get('net')} net, ${response2.get('total')} total")
                    return False
        return False

    def test_create_swms(self):
        """Test creating a SWMS document"""
        swms_data = {
            "project_name": "Test Construction Project",
            "site_address": "123 Test Street, Sydney NSW 2000",
            "date": "2025-01-15",
            "company_name": "Digital Leverage",
            "supervisor": "John Smith",
            "workers": ["Worker 1", "Worker 2"],
            "work_description": "Electrical installation and testing",
            "high_risk_activities": ["Working at heights", "Electrical work"],
            "hazards": [
                {
                    "hazard": "Electrical shock",
                    "risk_level": "High",
                    "control_measures": ["Use insulated tools", "Turn off power"],
                    "ppe_required": ["Safety gloves", "Safety boots"]
                }
            ],
            "emergency_contacts": "000 (Emergency)",
            "first_aid_location": "Site office"
        }
        
        success, response = self.run_test(
            "Create SWMS Document",
            "POST",
            "swms",
            200,
            data=swms_data
        )
        
        if success and 'id' in response:
            self.created_swms_ids.append(response['id'])
            print(f"✅ SWMS created with ID: {response['id']}")
            
            # Verify required fields
            if (response.get('project_name') == swms_data['project_name'] and
                response.get('site_address') == swms_data['site_address'] and
                len(response.get('hazards', [])) == 1):
                print(f"✅ SWMS data integrity verified")
                return True
            else:
                print(f"❌ SWMS data integrity failed")
                return False
        return False

    def test_get_all_swms(self):
        """Test getting all SWMS documents"""
        success, response = self.run_test(
            "Get All SWMS Documents",
            "GET",
            "swms",
            200
        )
        if success:
            print(f"✅ Retrieved {len(response)} SWMS documents")
        return success

    def test_get_swms_by_id(self):
        """Test getting a specific SWMS document"""
        if not self.created_swms_ids:
            print("❌ No SWMS available to retrieve")
            return False
            
        swms_id = self.created_swms_ids[0]
        success, response = self.run_test(
            "Get SWMS by ID",
            "GET",
            f"swms/{swms_id}",
            200
        )
        
        if success and response.get('id') == swms_id:
            print(f"✅ SWMS retrieved successfully")
            return True
        return False

    def test_update_swms(self):
        """Test updating a SWMS document"""
        if not self.created_swms_ids:
            print("❌ No SWMS available to update")
            return False
            
        swms_id = self.created_swms_ids[0]
        update_data = {
            "supervisor": "Jane Doe",
            "work_description": "Updated electrical installation and testing procedures"
        }
        
        success, response = self.run_test(
            "Update SWMS Document",
            "PUT",
            f"swms/{swms_id}",
            200,
            data=update_data
        )
        
        if success and response.get('supervisor') == "Jane Doe":
            print(f"✅ SWMS updated successfully")
            return True
        return False

    def test_swms_pdf_endpoint(self):
        """Test SWMS PDF generation endpoint"""
        if not self.created_swms_ids:
            print("❌ No SWMS available for PDF generation")
            return False
            
        swms_id = self.created_swms_ids[0]
        url = f"{self.api_url}/swms/{swms_id}/pdf"
        
        self.tests_run += 1
        print(f"\n🔍 Testing SWMS PDF Generation...")
        print(f"   URL: {url}")
        
        try:
            response = requests.get(url, timeout=15)
            
            if response.status_code == 200:
                self.tests_passed += 1
                content_type = response.headers.get('content-type', '')
                content_length = len(response.content)
                
                if 'application/pdf' in content_type and content_length > 1000:
                    print(f"✅ Passed - PDF generated successfully ({content_length} bytes)")
                    return True
                else:
                    print(f"❌ Failed - Invalid PDF response: {content_type}, {content_length} bytes")
                    return False
            else:
                print(f"❌ Failed - Status: {response.status_code}")
                return False
                
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False

    def test_delete_swms(self):
        """Test deleting a SWMS document"""
        if not self.created_swms_ids:
            print("❌ No SWMS available to delete")
            return False
            
        swms_id = self.created_swms_ids[-1]  # Delete the last created SWMS
        
        success, response = self.run_test(
            "Delete SWMS Document",
            "DELETE",
            f"swms/{swms_id}",
            200
        )
        if success:
            self.created_swms_ids.remove(swms_id)
            print(f"✅ SWMS {swms_id} deleted successfully")
        return success

    def test_invalid_task_operations(self):
        """Test error handling for invalid operations"""
        # Test getting non-existent task
        success, response = self.run_test(
            "Get Non-existent Task",
            "PUT",
            "tasks/invalid-id",
            404,
            data={"status": "Active"}
        )
        
        # Test deleting non-existent task
        success2, response2 = self.run_test(
            "Delete Non-existent Task",
            "DELETE",
            "tasks/invalid-id",
            404
        )
        
        return success and success2

    def test_invalid_swms_operations(self):
        """Test error handling for invalid SWMS operations"""
        # Test getting non-existent SWMS
        success, response = self.run_test(
            "Get Non-existent SWMS",
            "GET",
            "swms/invalid-id",
            404
        )
        
        # Test deleting non-existent SWMS
        success2, response2 = self.run_test(
            "Delete Non-existent SWMS",
            "DELETE",
            "swms/invalid-id",
            404
        )
        
        return success and success2

def main():
    print("🚀 Starting Smart Estimator OMNI API Tests")
    print("=" * 60)
    
    tester = SmartEstimatorAPITester()
    
    # Run all tests
    tests = [
        # Basic API tests
        tester.test_health_check,
        
        # Task CRUD tests
        tester.test_create_task_low_complexity,
        tester.test_create_task_medium_complexity,
        tester.test_create_task_high_complexity,
        tester.test_get_all_tasks,
        tester.test_update_task_status,
        tester.test_manual_hours_override,
        tester.test_get_statistics,
        
        # SWMS CRUD tests
        tester.test_create_swms,
        tester.test_get_all_swms,
        tester.test_get_swms_by_id,
        tester.test_update_swms,
        tester.test_swms_pdf_endpoint,
        
        # Error handling tests
        tester.test_invalid_task_operations,
        tester.test_invalid_swms_operations,
        
        # Cleanup tests
        tester.test_delete_task,
        tester.test_delete_swms
    ]
    
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
            tester.tests_run += 1
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())